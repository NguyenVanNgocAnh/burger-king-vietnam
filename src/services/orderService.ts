import {
  collection,
  doc,
  getDocs,
  limit,
  query,
  runTransaction,
  updateDoc,
  where
} from "firebase/firestore";
import { auth, db } from "./firebase";
import { CartItem, DeliveryMethod, Order, OrderItem, PaymentMethod } from "../types";

export interface PlaceOrderInput {
  recipientName: string;
  phone: string;
  address: string;
  note: string;
  deliveryMethod: DeliveryMethod;
  paymentMethod: PaymentMethod;
  promoCode?: string;
  items: CartItem[];
}

export async function placeOrder(input: PlaceOrderInput): Promise<Order> {
  const currentUser = auth.currentUser;
  if (!currentUser) {
    throw new Error("Vui lòng đăng nhập để đặt hàng.");
  }
  if (!input.recipientName.trim() || !input.phone.trim()) {
    throw new Error("Vui lòng nhập đầy đủ họ tên và số điện thoại.");
  }
  if (input.deliveryMethod === "delivery" && !input.address.trim()) {
    throw new Error("Vui lòng nhập địa chỉ giao hàng.");
  }
  if (!input.items.length) {
    throw new Error("Giỏ hàng của bạn đang trống.");
  }

  let promoDocRef = null;
  const codeUpper = input.promoCode?.trim().toUpperCase() || "";
  if (codeUpper) {
    const promoSnap = await getDocs(
      query(collection(db, "promotions"), where("code", "==", codeUpper), limit(1))
    );
    if (promoSnap.empty) {
      throw new Error(`Mã giảm giá "${codeUpper}" không tồn tại.`);
    }
    promoDocRef = promoSnap.docs[0].ref;
  }

  const uid = currentUser.uid;
  const orderRef = doc(collection(db, "orders"));

  return await runTransaction(db, async (tx) => {
    const userRef = doc(db, "users", uid);
    const settingsRef = doc(db, "settings", "store");
    const cartRef = doc(db, "carts", uid);

    const userSnap = await tx.get(userRef);
    const settingsSnap = await tx.get(settingsRef);
    const promoSnap = promoDocRef ? await tx.get(promoDocRef) : null;

    const productSnaps = await Promise.all(
      input.items.map((item) => tx.get(doc(db, "products", item.productId)))
    );

    if (userSnap.exists() && userSnap.data().isLocked === true) {
      throw new Error("Tài khoản của bạn đã bị khóa bởi quản trị viên.");
    }

    const shippingStandard = settingsSnap.exists()
      ? Number(settingsSnap.data().shippingFeeStandard ?? 20000)
      : 20000;
    const freeShipThreshold = settingsSnap.exists()
      ? Number(settingsSnap.data().freeShipThreshold ?? 200000)
      : 200000;

    let subtotal = 0;
    const verifiedItems: OrderItem[] = [];
    const productSoldUpdates: Array<{ ref: ReturnType<typeof doc>; nextSold: number }> = [];
    const soldDeltaMap = new Map<string, number>();

    for (let i = 0; i < input.items.length; i++) {
      const reqItem = input.items[i];
      const prodSnap = productSnaps[i];

      if (!prodSnap.exists()) {
        throw new Error(`Sản phẩm "${reqItem.name}" không còn tồn tại.`);
      }
      if (reqItem.quantity <= 0 || !Number.isInteger(reqItem.quantity)) {
        throw new Error("Số lượng sản phẩm không hợp lệ.");
      }

      const prod = prodSnap.data();
      if (!prod.isActive || !prod.inStock) {
        throw new Error(`Sản phẩm "${prod.name}" đã hết hàng hoặc ngừng kinh doanh.`);
      }

      const unitPrice = prod.salePrice && prod.salePrice > 0 ? prod.salePrice : prod.price;
      subtotal += unitPrice * reqItem.quantity;

      verifiedItems.push({
        productId: prodSnap.id,
        code: prod.code,
        name: prod.name,
        image: prod.image,
        unitPrice,
        quantity: reqItem.quantity,
        selectedSide: reqItem.selectedSide || "",
        note: reqItem.note || "",
        categoryId: prod.categoryId
      });

      soldDeltaMap.set(prodSnap.id, (soldDeltaMap.get(prodSnap.id) || 0) + reqItem.quantity);
    }

    const seenIds = new Set<string>();
    for (let i = 0; i < productSnaps.length; i++) {
      const pSnap = productSnaps[i];
      if (!seenIds.has(pSnap.id)) {
        seenIds.add(pSnap.id);
        const currentSold = Number(pSnap.data()?.soldCount || 0);
        productSoldUpdates.push({
          ref: pSnap.ref,
          nextSold: currentSold + (soldDeltaMap.get(pSnap.id) || 0)
        });
      }
    }

    let discountAmount = 0;
    let appliedPromoCode: string | null = null;
    let nextPromoUsedCount = 0;

    if (promoSnap && promoSnap.exists()) {
      const promo = promoSnap.data();
      const now = new Date().toISOString();

      if (!promo.isActive) throw new Error("Mã giảm giá đã bị vô hiệu hóa.");
      if (now < promo.startDate || now > promo.endDate) {
        throw new Error("Mã giảm giá chưa đến hạn hoặc đã hết hạn.");
      }
      if (promo.usedCount >= promo.usageLimit) {
        throw new Error("Mã giảm giá đã hết lượt sử dụng.");
      }
      if (subtotal < promo.minOrderValue) {
        throw new Error(
          `Đơn hàng tối thiểu ${Number(promo.minOrderValue).toLocaleString("vi-VN")} ₫ để áp dụng mã.`
        );
      }

      if (promo.type === "percent") {
        discountAmount = Math.round((subtotal * promo.value) / 100);
        if (promo.maxDiscount > 0) {
          discountAmount = Math.min(discountAmount, promo.maxDiscount);
        }
      } else {
        discountAmount = promo.value;
      }

      discountAmount = Math.min(discountAmount, subtotal);
      appliedPromoCode = promo.code;
      nextPromoUsedCount = Number(promo.usedCount || 0) + 1;
    }

    const shippingFee =
      input.deliveryMethod === "pickup" || subtotal >= freeShipThreshold ? 0 : shippingStandard;
    const totalAmount = Math.max(0, subtotal + shippingFee - discountAmount);

    const nowIso = new Date().toISOString();
    const orderCode = `BK-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;

    const newOrderData: Omit<Order, "id"> = {
      orderCode,
      userId: uid,
      recipientName: input.recipientName.trim(),
      phone: input.phone.trim(),
      address:
        input.deliveryMethod === "pickup"
          ? "Nhận tại cửa hàng Burger King (123 Nguyễn Huệ, Q.1)"
          : input.address.trim(),
      note: input.note?.trim() || "",
      deliveryMethod: input.deliveryMethod,
      paymentMethod: input.paymentMethod,
      paymentNote:
        input.paymentMethod === "COD"
          ? "Thanh toán khi nhận hàng"
          : "Thanh toán mô phỏng phục vụ đồ án (không giao dịch tiền thật)",
      items: verifiedItems,
      subtotal,
      shippingFee,
      discountAmount,
      promoCode: appliedPromoCode,
      totalAmount,
      status: "pending",
      createdAt: nowIso,
      updatedAt: nowIso
    };

    tx.set(orderRef, newOrderData);

    for (const upd of productSoldUpdates) {
      tx.update(upd.ref, { soldCount: upd.nextSold });
    }

    if (promoDocRef && appliedPromoCode) {
      tx.update(promoDocRef, { usedCount: nextPromoUsedCount });
    }

    tx.delete(cartRef);

    return { id: orderRef.id, ...newOrderData };
  });
}

export async function cancelCustomerOrder(orderId: string, reason = "Khách hàng yêu cầu hủy") {
  await updateDoc(doc(db, "orders", orderId), {
    status: "cancelled",
    cancelReason: reason,
    updatedAt: new Date().toISOString()
  });
}