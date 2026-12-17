import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { collection, getDocs, query, where } from "firebase/firestore";
import { AlertTriangle, CheckCircle2, Tag } from "lucide-react";
import { db } from "../../services/firebase";
import { useAuth } from "../../hooks/useAuth";
import { useCart } from "../../hooks/useCart";
import { placeOrder } from "../../services/orderService";
import { Address, DeliveryMethod, Order, PaymentMethod, Promotion } from "../../types";
import { formatVND, isValidVNPhone } from "../../utils/format";
import toast from "react-hot-toast";

export const CheckoutPage: React.FC = () => {
  const { profile, firebaseUser } = useAuth();
  const { items, subtotal, clearCart } = useCart();
  const navigate = useNavigate();

  const [recipientName, setRecipientName] = useState(profile?.fullName || "");
  const [phone, setPhone] = useState(profile?.phone || "");
  const [address, setAddress] = useState("");
  const [note, setNote] = useState("");
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>("delivery");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("COD");
  const [savedAddresses, setSavedAddresses] = useState<Address[]>([]);

  const [promoInput, setPromoInput] = useState("");
  const [appliedPromo, setAppliedPromo] = useState<Promotion | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [createdOrder, setCreatedOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (profile) {
      setRecipientName((prev) => prev || profile.fullName);
      setPhone((prev) => prev || profile.phone);
    }
  }, [profile]);

  useEffect(() => {
    const loadAddresses = async () => {
      if (!firebaseUser) return;
      const snap = await getDocs(
        query(collection(db, "addresses"), where("userId", "==", firebaseUser.uid))
      );
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Address));
      setSavedAddresses(list);
      const def = list.find((a) => a.isDefault) || list[0];
      if (def) {
        setAddress(def.fullAddress);
        setRecipientName(def.recipientName);
        setPhone(def.phone);
      }
    };
    loadAddresses();
  }, [firebaseUser]);

  const handleApplyPromo = async () => {
    const code = promoInput.trim().toUpperCase();
    if (!code) {
      setAppliedPromo(null);
      return;
    }
    try {
      const snap = await getDocs(query(collection(db, "promotions"), where("code", "==", code)));
      if (snap.empty) {
        toast.error("Mã giảm giá không tồn tại!");
        return;
      }
      const promo = { id: snap.docs[0].id, ...snap.docs[0].data() } as Promotion;
      const now = new Date().toISOString();

      if (!promo.isActive) {
        toast.error("Mã giảm giá đã ngừng hoạt động!");
        return;
      }
      if (now < promo.startDate || now > promo.endDate) {
        toast.error("Mã giảm giá chưa bắt đầu hoặc đã hết hạn!");
        return;
      }
      if (promo.usedCount >= promo.usageLimit) {
        toast.error("Mã giảm giá đã hết lượt sử dụng!");
        return;
      }
      if (subtotal < promo.minOrderValue) {
        toast.error(`Đơn hàng tối thiểu ${formatVND(promo.minOrderValue)} mới áp dụng được mã này!`);
        return;
      }

      setAppliedPromo(promo);
      toast.success(`Đã áp dụng mã ${promo.code}!`);
    } catch {
      toast.error("Lỗi khi kiểm tra mã giảm giá.");
    }
  };

  const shippingFee = deliveryMethod === "pickup" || subtotal >= 200000 ? 0 : 20000;
  let discountAmount = 0;
  if (appliedPromo) {
    discountAmount =
      appliedPromo.type === "percent"
        ? Math.min(Math.round((subtotal * appliedPromo.value) / 100), appliedPromo.maxDiscount || Infinity)
        : appliedPromo.value;
    discountAmount = Math.min(discountAmount, subtotal);
  }
  const totalAmount = Math.max(0, subtotal + shippingFee - discountAmount);

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!items.length) {
      toast.error("Giỏ hàng đang trống!");
      return;
    }
    if (!recipientName.trim()) {
      toast.error("Vui lòng nhập họ tên người nhận!");
      return;
    }
    if (!isValidVNPhone(phone)) {
      toast.error("Số điện thoại không hợp lệ!");
      return;
    }
    if (deliveryMethod === "delivery" && !address.trim()) {
      toast.error("Vui lòng nhập địa chỉ giao hàng!");
      return;
    }

    setSubmitting(true);
    try {
      const order = await placeOrder({
        recipientName,
        phone,
        address,
        note,
        deliveryMethod,
        paymentMethod,
        promoCode: appliedPromo?.code || "",
        items
      });
      clearCart();
      setCreatedOrder(order);
      toast.success("Đặt hàng thành công!");
    } catch (err: unknown) {
      toast.error((err as Error).message || "Đặt hàng thất bại, vui lòng thử lại.");
    } finally {
      setSubmitting(false);
    }
  };

  if (createdOrder) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12">
        <div className="bg-white rounded-3xl p-8 border border-bk-brown/10 shadow-md text-center">
          <CheckCircle2 className="w-16 h-16 text-green-600 mx-auto mb-3" />
          <h1 className="text-2xl font-black text-bk-brown">ĐẶT HÀNG THÀNH CÔNG!</h1>
          <p className="text-sm text-bk-brown/75 mt-1">
            Mã đơn hàng của bạn: <strong className="text-bk-red">{createdOrder.orderCode}</strong>
          </p>

          <div className="bg-bk-creamLight rounded-2xl p-5 text-left mt-6 space-y-2 text-sm">
            <p><strong>Người nhận:</strong> {createdOrder.recipientName} – {createdOrder.phone}</p>
            <p><strong>Địa chỉ:</strong> {createdOrder.address}</p>
            <p><strong>Phương thức thanh toán:</strong> {createdOrder.paymentMethod}</p>
            <div className="border-t border-bk-brown/10 pt-2 mt-2 space-y-1">
              {createdOrder.items.map((it, idx) => (
                <div key={idx} className="flex justify-between">
                  <span>{it.quantity}x {it.name}</span>
                  <span className="font-bold">{formatVND(it.unitPrice * it.quantity)}</span>
                </div>
              ))}
            </div>
            <div className="border-t border-bk-brown/10 pt-2 flex justify-between font-black text-base text-bk-red">
              <span>Tổng thanh toán</span>
              <span>{formatVND(createdOrder.totalAmount)}</span>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button onClick={() => navigate("/tai-khoan")} className="bk-btn-primary px-6 py-3">
              Theo dõi đơn hàng
            </button>
            <button onClick={() => navigate("/thuc-don")} className="bk-btn-orange px-6 py-3">
              Tiếp tục đặt món
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-black mb-6">THANH TOÁN ĐƠN HÀNG</h1>

      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-3xl p-6 border border-bk-brown/10">
            <h2 className="font-black text-lg mb-4">1. Hình thức nhận hàng</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label
                className={`p-4 rounded-2xl border-2 cursor-pointer flex items-center gap-3 ${
                  deliveryMethod === "delivery" ? "border-bk-red bg-bk-creamLight" : "border-bk-brown/15"
                }`}
              >
                <input
                  type="radio"
                  checked={deliveryMethod === "delivery"}
                  onChange={() => setDeliveryMethod("delivery")}
                  className="accent-bk-red"
                />
                <div>
                  <span className="font-bold block text-sm">Giao hàng tận nơi</span>
                  <span className="text-xs text-bk-brown/70">Miễn phí đơn từ 200.000 ₫</span>
                </div>
              </label>

              <label
                className={`p-4 rounded-2xl border-2 cursor-pointer flex items-center gap-3 ${
                  deliveryMethod === "pickup" ? "border-bk-red bg-bk-creamLight" : "border-bk-brown/15"
                }`}
              >
                <input
                  type="radio"
                  checked={deliveryMethod === "pickup"}
                  onChange={() => setDeliveryMethod("pickup")}
                  className="accent-bk-red"
                />
                <div>
                  <span className="font-bold block text-sm">Nhận tại cửa hàng</span>
                  <span className="text-xs text-bk-brown/70">123 Nguyễn Huệ, Q.1 (0 ₫ phí ship)</span>
                </div>
              </label>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-6 border border-bk-brown/10 space-y-4">
            <h2 className="font-black text-lg">2. Thông tin người nhận</h2>

            {savedAddresses.length > 0 && deliveryMethod === "delivery" && (
              <div>
                <label className="block text-xs font-bold text-bk-brown/70 mb-1.5">
                  Chọn nhanh địa chỉ đã lưu:
                </label>
                <div className="flex flex-wrap gap-2">
                  {savedAddresses.map((a) => (
                    <button
                      type="button"
                      key={a.id}
                      onClick={() => {
                        setRecipientName(a.recipientName);
                        setPhone(a.phone);
                        setAddress(a.fullAddress);
                      }}
                      className="text-xs font-bold px-3 py-1.5 rounded-full bg-bk-cream hover:bg-bk-orange/40"
                    >
                      {a.fullAddress}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold mb-1">Họ tên người nhận *</label>
                <input
                  type="text"
                  value={recipientName}
                  onChange={(e) => setRecipientName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-bk-brown/20 outline-none focus:border-bk-red"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-bold mb-1">Số điện thoại *</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-bk-brown/20 outline-none focus:border-bk-red"
                  required
                />
              </div>
            </div>

            {deliveryMethod === "delivery" && (
              <div>
                <label className="block text-sm font-bold mb-1">Địa chỉ giao hàng *</label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Số nhà, đường, phường/xã, quận/huyện..."
                  className="w-full px-4 py-2.5 rounded-xl border border-bk-brown/20 outline-none focus:border-bk-red"
                  required
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-bold mb-1">Ghi chú đơn hàng</label>
              <textarea
                rows={2}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="VD: Gọi trước khi giao, lấy thêm tương ớt..."
                className="w-full px-4 py-2.5 rounded-xl border border-bk-brown/20 outline-none focus:border-bk-red"
              />
            </div>
          </div>

          <div className="bg-white rounded-3xl p-6 border border-bk-brown/10 space-y-3">
            <h2 className="font-black text-lg">3. Phương thức thanh toán</h2>

            <div className="bg-amber-50 border border-amber-300 text-amber-900 rounded-2xl p-3.5 text-xs flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
              <span>
                <strong>Thông báo thử nghiệm đồ án:</strong> Các phương thức thanh toán trực tuyến (Chuyển khoản, MoMo, VNPay) chỉ là <strong>mô phỏng phục vụ đồ án</strong>, không kết nối cổng thanh toán và không thực hiện giao dịch tiền thật.
              </span>
            </div>

            {(
              [
                { id: "COD", title: "Thanh toán khi nhận hàng (COD)" },
                { id: "BANK", title: "Chuyển khoản ngân hàng (Mô phỏng đồ án)" },
                { id: "MOMO", title: "Ví điện tử MoMo (Mô phỏng đồ án)" },
                { id: "VNPAY", title: "Cổng VNPay (Mô phỏng đồ án)" }
              ] as const
            ).map((pm) => (
              <label
                key={pm.id}
                className={`p-3.5 rounded-2xl border flex items-center gap-3 cursor-pointer ${
                  paymentMethod === pm.id ? "border-bk-red bg-bk-creamLight" : "border-bk-brown/15"
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={paymentMethod === pm.id}
                  onChange={() => setPaymentMethod(pm.id)}
                  className="accent-bk-red"
                />
                <span className="font-bold text-sm">{pm.title}</span>
              </label>
            ))}

            {paymentMethod !== "COD" && (
              <div className="bg-bk-creamLight p-4 rounded-2xl border border-dashed border-bk-red text-xs space-y-1">
                <p className="font-bold text-bk-red">Thông tin thanh toán mô phỏng ({paymentMethod}):</p>
                <p>• Đơn vị thụ hưởng: BURGER KING ĐỒ ÁN</p>
                <p>• Số tiền cần thanh toán: <strong>{formatVND(totalAmount)}</strong></p>
                <p>• Nhấn "Xác nhận đặt hàng" để hoàn tất quy trình mô phỏng và lưu đơn vào Firebase.</p>
              </div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-3xl p-6 border border-bk-brown/10 h-fit shadow-sm">
          <h2 className="font-black text-lg mb-4">ĐƠN HÀNG CỦA BẠN</h2>
          <div className="space-y-2.5 max-h-60 overflow-y-auto pb-4 border-b border-bk-brown/10 text-sm">
            {items.map((it) => (
              <div key={it.cartItemId} className="flex justify-between gap-2">
                <span>{it.quantity}x {it.name}</span>
                <span className="font-bold shrink-0">{formatVND(it.unitPrice * it.quantity)}</span>
              </div>
            ))}
          </div>

          <div className="py-4 border-b border-bk-brown/10">
            <label className="text-xs font-bold flex items-center gap-1 mb-1.5">
              <Tag className="w-3.5 h-3.5 text-bk-red" /> Mã giảm giá
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value)}
                placeholder="VD: KING20, GIAM30K"
                className="flex-1 px-3 py-2 rounded-xl border border-bk-brown/20 text-sm uppercase outline-none focus:border-bk-red"
              />
              <button
                type="button"
                onClick={handleApplyPromo}
                className="px-4 py-2 rounded-xl bg-bk-brown text-white font-bold text-xs hover:bg-bk-red"
              >
                Áp dụng
              </button>
            </div>
            {appliedPromo && (
              <p className="text-xs text-green-700 font-bold mt-1.5">
                Đang áp dụng: {appliedPromo.code} ({appliedPromo.title})
              </p>
            )}
          </div>

          <div className="space-y-2 py-4 text-sm">
            <div className="flex justify-between">
              <span>Tạm tính</span>
              <span className="font-bold">{formatVND(subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span>Phí giao hàng</span>
              <span className="font-bold">{shippingFee === 0 ? "Miễn phí" : formatVND(shippingFee)}</span>
            </div>
            <div className="flex justify-between text-green-700">
              <span>Giảm giá</span>
              <span className="font-bold">-{formatVND(discountAmount)}</span>
            </div>
            <div className="flex justify-between text-xl font-black text-bk-red pt-2 border-t border-bk-brown/10">
              <span>Tổng cộng</span>
              <span>{formatVND(totalAmount)}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting || items.length === 0}
            className="w-full bk-btn-primary py-3.5 text-base"
          >
            {submitting ? "Đang xử lý đơn hàng..." : "Xác nhận đặt hàng"}
          </button>
        </div>
      </form>
    </div>
  );
};