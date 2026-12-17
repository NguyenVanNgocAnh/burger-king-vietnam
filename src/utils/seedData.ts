import { doc, getDoc, writeBatch } from "firebase/firestore";
import { db } from "../services/firebase";
import { OrderStatus } from "../types";

const IMG = {
  whopper: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80",
  cheese: "https://images.unsplash.com/photo-1607013251379-e6eecfffe234?auto=format&fit=crop&w=800&q=80",
  bacon: "https://images.unsplash.com/photo-1553979459-d2229ba7433b?auto=format&fit=crop&w=800&q=80",
  mushroom: "https://images.unsplash.com/photo-1608767221051-2b9d18f35a2f?auto=format&fit=crop&w=800&q=80",
  double: "https://images.unsplash.com/photo-1551782450-a2132b4ba21d?auto=format&fit=crop&w=800&q=80",
  bbq: "https://images.unsplash.com/photo-1627662235824-d9f447830c76?auto=format&fit=crop&w=800&q=80",
  spicy: "https://images.unsplash.com/photo-1695217765865-7c0a7f211de7?auto=format&fit=crop&w=800&q=80",
  chicken: "https://images.unsplash.com/photo-1481070555726-e2fe8357725c?auto=format&fit=crop&w=800&q=80",
  wings: "https://images.unsplash.com/photo-1608039829572-f8d0d646ff5f?auto=format&fit=crop&w=800&q=80",
  fries: "https://images.unsplash.com/photo-1541592106381-b31e9677c0e5?auto=format&fit=crop&w=800&q=80",
  nachos: "https://images.unsplash.com/photo-1582169296194-e4d644c48063?auto=format&fit=crop&w=800&q=80",
  soda: "https://images.unsplash.com/photo-1544241907-f3f1f5ded15a?auto=format&fit=crop&w=800&q=80",
  can: "https://images.unsplash.com/photo-1622483767028-3f66f32aef97?auto=format&fit=crop&w=800&q=80"
};

export async function seedDatabaseIfNeeded(): Promise<boolean> {
  const initRef = doc(db, "settings", "init");
  const initSnap = await getDoc(initRef);
  if (initSnap.exists() && initSnap.data()?.seeded === true) {
    return false;
  }

  const batch = writeBatch(db);
  const now = new Date().toISOString();

  batch.set(doc(db, "settings", "store"), {
    storeName: "Burger King Đồ Án",
    hotline: "1900 6960",
    email: "hotro@bk-demo.vn",
    address: "123 Nguyễn Huệ, Quận 1, TP. Hồ Chí Minh",
    openHours: "09:00 - 22:30 (Hàng ngày)",
    shippingFeeStandard: 20000,
    freeShipThreshold: 200000,
    disclaimer: "Giá bán và dữ liệu chỉ mang tính minh họa phục vụ đồ án."
  });

  const categories = [
    { id: "cat-beef", name: "Burger bò", slug: "burger-bo", description: "Burger bò nướng lửa trực tiếp", isVisible: true, orderIndex: 1 },
    { id: "cat-chicken", name: "Burger gà", slug: "burger-ga", description: "Burger ức gà giòn & nướng", isVisible: true, orderIndex: 2 },
    { id: "cat-fish", name: "Burger cá", slug: "burger-ca", description: "Burger phi lê cá tuyết giòn rụm", isVisible: true, orderIndex: 3 },
    { id: "cat-fried-chicken", name: "Gà rán", slug: "ga-ran", description: "Gà rán giòn cay & truyền thống", isVisible: true, orderIndex: 4 },
    { id: "cat-fries", name: "Khoai tây chiên", slug: "khoai-tay-chien", description: "Khoai tây chiên vàng giòn", isVisible: true, orderIndex: 5 },
    { id: "cat-sides", name: "Món ăn kèm", slug: "mon-an-kem", description: "Gà viên, hành vòng, phô mai que", isVisible: true, orderIndex: 6 },
    { id: "cat-drinks", name: "Nước giải khát", slug: "nuoc-giai-khat", description: "Pepsi, 7Up, trà đào mát lạnh", isVisible: true, orderIndex: 7 },
    { id: "cat-combo-solo", name: "Combo cá nhân", slug: "combo-ca-nhan", description: "Combo tiết kiệm cho 1 người", isVisible: true, orderIndex: 8 },
    { id: "cat-combo-family", name: "Combo gia đình", slug: "combo-gia-dinh", description: "Tiệc thịnh soạn 3-5 người", isVisible: true, orderIndex: 9 },
    { id: "cat-promo", name: "Sản phẩm khuyến mãi", slug: "san-pham-khuyen-mai", description: "Ưu đãi giá sốc mỗi ngày", isVisible: true, orderIndex: 10 }
  ];
  categories.forEach((c) => batch.set(doc(db, "categories", c.id), c));

  const products = [
    { id: "prod-01", code: "BK-WHOP-01", name: "Whopper Bò Nướng Lửa", categoryId: "cat-beef", price: 119000, salePrice: 99000, image: IMG.whopper, description: "Bánh mì mè kẹp thịt bò nướng lửa 100% cùng cà chua, xà lách, dưa leo muối và sốt mayo.", ingredients: ["Bò nướng lửa", "Xà lách", "Cà chua", "Dưa muối", "Sốt Mayo"], sideOptions: ["Không kèm", "Thêm Phô mai (+15k)", "Thêm Thịt xông khói (+20k)"], inStock: true, isBestSeller: true, isNew: false, soldCount: 420 },
    { id: "prod-02", code: "BK-DWHOP-02", name: "Double Whopper Hai Tầng", categoryId: "cat-beef", price: 159000, salePrice: null, image: IMG.double, description: "Gấp đôi thịt bò nướng lửa thơm lừng dành cho tín đồ yêu thịt.", ingredients: ["2 miếng bò nướng", "Phô mai Cheddar", "Hành tây", "Cà chua"], sideOptions: ["Không kèm", "Thêm Phô mai (+15k)"], inStock: true, isBestSeller: true, isNew: false, soldCount: 315 },
    { id: "prod-03", code: "BK-CHZ-03", name: "Cheeseburger Truyền Thống", categoryId: "cat-beef", price: 59000, salePrice: 49000, image: IMG.cheese, description: "Burger bò kẹp phô mai Cheddar tan chảy béo ngậy cùng mù tạt vàng.", ingredients: ["Thịt bò", "Phô mai Cheddar", "Dưa muối", "Tương cà"], sideOptions: ["Không kèm", "Thêm Phô mai (+15k)"], inStock: true, isBestSeller: true, isNew: false, soldCount: 530 },
    { id: "prod-04", code: "BK-BAC-04", name: "Bacon King Phô Mai", categoryId: "cat-beef", price: 149000, salePrice: null, image: IMG.bacon, description: "Hai lớp bò nướng kết hợp thịt xông khói giòn tan và sốt BBQ.", ingredients: ["2 bò nướng", "Thịt xông khói", "Phô mai", "Sốt BBQ"], sideOptions: ["Không kèm"], inStock: true, isBestSeller: false, isNew: true, soldCount: 180 },
    { id: "prod-05", code: "BK-MUSH-05", name: "Burger Bò Sốt Nấm Phô Mai", categoryId: "cat-beef", price: 109000, salePrice: null, image: IMG.mushroom, description: "Sốt nấm kem thơm béo phủ trên miếng bò nướng nóng hổi.", ingredients: ["Bò nướng", "Sốt nấm Thụy Sĩ", "Phô mai"], sideOptions: ["Không kèm"], inStock: true, isBestSeller: false, isNew: false, soldCount: 142 },
    { id: "prod-06", code: "BK-BBQ-06", name: "Burger Bò BBQ Hành Chiên", categoryId: "cat-beef", price: 95000, salePrice: null, image: IMG.bbq, description: "Hành vòng chiên giòn kết hợp sốt BBQ đậm chất Mỹ.", ingredients: ["Bò nướng", "Hành vòng giòn", "Sốt BBQ"], sideOptions: ["Không kèm"], inStock: false, isBestSeller: false, isNew: false, soldCount: 95 },
    { id: "prod-07", code: "BK-CHK-07", name: "Chicken Burger Giòn Truyền Thống", categoryId: "cat-chicken", price: 69000, salePrice: null, image: IMG.chicken, description: "Phi lê ức gà tẩm bột chiên giòn rụm cùng rau xà lách tươi.", ingredients: ["Gà chiên giòn", "Xà lách", "Sốt Mayo"], sideOptions: ["Không kèm", "Thêm Phô mai"], inStock: true, isBestSeller: true, isNew: false, soldCount: 380 },
    { id: "prod-08", code: "BK-SCHK-08", name: "Chicken Burger Cay Bùng Nổ", categoryId: "cat-chicken", price: 79000, salePrice: 69000, image: IMG.spicy, description: "Đùi gà rút xương ướp gia vị cay nồng, giòn tan.", ingredients: ["Đùi gà cay", "Xà lách", "Sốt ớt"], sideOptions: ["Không kèm"], inStock: true, isBestSeller: false, isNew: true, soldCount: 210 },
    { id: "prod-09", code: "BK-GCHK-09", name: "Burger Gà Nướng Mật Ong", categoryId: "cat-chicken", price: 85000, salePrice: null, image: IMG.chicken, description: "Ức gà nướng áp chảo ít béo kết hợp sốt mù tạt mật ong.", ingredients: ["Gà nướng", "Cà chua", "Sốt mật ong"], sideOptions: ["Không kèm"], inStock: true, isBestSeller: false, isNew: false, soldCount: 112 },
    { id: "prod-10", code: "BK-TCHK-10", name: "Burger Gà Phô Mai Tan Chảy", categoryId: "cat-chicken", price: 89000, salePrice: null, image: IMG.cheese, description: "Gà giòn phủ 2 lớp phô mai Cheddar ấm nóng.", ingredients: ["Gà giòn", "2 lớp phô mai", "Sốt kem"], sideOptions: ["Không kèm"], inStock: true, isBestSeller: false, isNew: false, soldCount: 130 },
    { id: "prod-11", code: "BK-FSH-11", name: "Burger Cá Tuyết Sốt Tartar", categoryId: "cat-fish", price: 75000, salePrice: null, image: IMG.chicken, description: "Cá tuyết chiên vàng giòn bên ngoài, mềm ngọt bên trong với sốt Tartar.", ingredients: ["Phi lê cá tuyết", "Sốt Tartar", "Phô mai"], sideOptions: ["Không kèm"], inStock: true, isBestSeller: false, isNew: false, soldCount: 155 },
    { id: "prod-12", code: "BK-DFSH-12", name: "Double Burger Cá Phô Mai", categoryId: "cat-fish", price: 99000, salePrice: null, image: IMG.double, description: "Hai lớp cá chiên giòn nhân đôi độ ngon.", ingredients: ["2 miếng cá chiên", "Phô mai", "Sốt Tartar"], sideOptions: ["Không kèm"], inStock: true, isBestSeller: false, isNew: true, soldCount: 64 },
    { id: "prod-13", code: "BK-FC-13", name: "Gà Rán Giòn Cay (2 Miếng)", categoryId: "cat-fried-chicken", price: 79000, salePrice: null, image: IMG.wings, description: "2 miếng gà rán tẩm ướp đậm đà, da giòn thịt mọng.", ingredients: ["Đùi/Má đùi gà", "Gia vị cay"], sideOptions: ["Tương ớt", "Tương cà"], inStock: true, isBestSeller: true, isNew: false, soldCount: 290 },
    { id: "prod-14", code: "BK-FC-14", name: "Gà Rán Không Cay (2 Miếng)", categoryId: "cat-fried-chicken", price: 79000, salePrice: null, image: IMG.wings, description: "Lựa chọn hoàn hảo cho trẻ em và người không ăn cay.", ingredients: ["Gà tươi", "Bột chiên giòn"], sideOptions: ["Tương cà"], inStock: true, isBestSeller: false, isNew: false, soldCount: 220 },
    { id: "prod-15", code: "BK-FC-15", name: "Gà Rán Sốt BBQ (4 Miếng)", categoryId: "cat-fried-chicken", price: 149000, salePrice: 129000, image: IMG.wings, description: "4 miếng gà rán phủ lớp sốt BBQ khói óng ả.", ingredients: ["4 miếng gà", "Sốt BBQ"], sideOptions: ["Tương ớt"], inStock: true, isBestSeller: false, isNew: true, soldCount: 145 },
    { id: "prod-16", code: "BK-FRY-16", name: "Khoai Tây Chiên Cỡ Vừa", categoryId: "cat-fries", price: 35000, salePrice: null, image: IMG.fries, description: "Khoai tây cắt dày chiên vàng giòn rụm.", ingredients: ["Khoai tây", "Muối tinh"], sideOptions: ["Tương cà", "Tương ớt"], inStock: true, isBestSeller: true, isNew: false, soldCount: 610 },
    { id: "prod-17", code: "BK-FRY-17", name: "Khoai Tây Chiên Cỡ Lớn", categoryId: "cat-fries", price: 45000, salePrice: null, image: IMG.fries, description: "Phần khoai tây cỡ lớn chia sẻ cùng bạn bè.", ingredients: ["Khoai tây", "Muối tinh"], sideOptions: ["Tương cà", "Sốt phô mai (+10k)"], inStock: true, isBestSeller: false, isNew: false, soldCount: 340 },
    { id: "prod-18", code: "BK-FRY-18", name: "Khoai Tây Lắc Phô Mai", categoryId: "cat-fries", price: 49000, salePrice: null, image: IMG.fries, description: "Khoai tây chiên phủ bột phô mai mặn ngọt thơm lừng.", ingredients: ["Khoai tây", "Bột phô mai"], sideOptions: ["Không kèm"], inStock: true, isBestSeller: false, isNew: true, soldCount: 270 },
    { id: "prod-19", code: "BK-SIDE-19", name: "Gà Viên Nuggets (6 Viên)", categoryId: "cat-sides", price: 49000, salePrice: null, image: IMG.wings, description: "6 viên gà chiên giòn chấm kèm sốt BBQ.", ingredients: ["Thịt gà xay", "Sốt BBQ"], sideOptions: ["Sốt BBQ", "Sốt Mayo"], inStock: true, isBestSeller: false, isNew: false, soldCount: 245 },
    { id: "prod-20", code: "BK-SIDE-20", name: "Hành Tây Vòng Chiên Giòn", categoryId: "cat-sides", price: 39000, salePrice: null, image: IMG.nachos, description: "Hành tây thái khoanh chiên giòn đặc trưng của Burger King.", ingredients: ["Hành tây", "Bột chiên giòn"], sideOptions: ["Tương cà"], inStock: true, isBestSeller: false, isNew: false, soldCount: 185 },
    { id: "prod-21", code: "BK-SIDE-21", name: "Phô Mai Que Kéo Sợi (4 Thanh)", categoryId: "cat-sides", price: 55000, salePrice: null, image: IMG.nachos, description: "Phô mai Mozzarella chiên giòn kéo sợi hấp dẫn.", ingredients: ["Phô mai Mozzarella", "Vỏ giòn"], sideOptions: ["Tương cà"], inStock: false, isBestSeller: false, isNew: true, soldCount: 120 },
    { id: "prod-22", code: "BK-DRK-22", name: "Pepsi Mát Lạnh (Cỡ Lớn)", categoryId: "cat-drinks", price: 25000, salePrice: null, image: IMG.soda, description: "Ly Pepsi có ga sảng khoái cùng đá viên.", ingredients: ["Nước ngọt Pepsi", "Đá viên"], sideOptions: ["Ít đá", "Bình thường"], inStock: true, isBestSeller: true, isNew: false, soldCount: 780 },
    { id: "prod-23", code: "BK-DRK-23", name: "Pepsi Không Calo (Lon)", categoryId: "cat-drinks", price: 25000, salePrice: null, image: IMG.can, description: "Giữ trọn vị Pepsi mà không lo đường.", ingredients: ["Pepsi Zero Sugar"], sideOptions: ["Ly đá kèm"], inStock: true, isBestSeller: false, isNew: false, soldCount: 290 },
    { id: "prod-24", code: "BK-DRK-24", name: "7Up Chanh Tươi", categoryId: "cat-drinks", price: 25000, salePrice: null, image: IMG.soda, description: "Nước ngọt vị chanh thanh mát giải nhiệt.", ingredients: ["7Up", "Đá viên"], sideOptions: ["Ít đá"], inStock: true, isBestSeller: false, isNew: false, soldCount: 210 },
    { id: "prod-25", code: "BK-CBS-25", name: "Combo Whopper Cá Nhân", categoryId: "cat-combo-solo", price: 149000, salePrice: 129000, image: IMG.whopper, description: "01 Whopper Bò + 01 Khoai tây chiên vừa + 01 Pepsi.", ingredients: ["Whopper", "Khoai tây vừa", "Pepsi"], sideOptions: ["Đổi sang 7Up"], inStock: true, isBestSeller: true, isFeaturedCombo: true, isNew: false, soldCount: 490 },
    { id: "prod-26", code: "BK-CBS-26", name: "Combo Chicken Burger Tiết Kiệm", categoryId: "cat-combo-solo", price: 109000, salePrice: 95000, image: IMG.chicken, description: "01 Chicken Burger + 01 Khoai tây vừa + 01 Pepsi.", ingredients: ["Chicken Burger", "Khoai tây vừa", "Pepsi"], sideOptions: ["Đổi sang 7Up"], inStock: true, isFeaturedCombo: true, isNew: false, soldCount: 360 },
    { id: "prod-27", code: "BK-CBS-27", name: "Combo Double Whopper Đậm Vị", categoryId: "cat-combo-solo", price: 189000, salePrice: 169000, image: IMG.double, description: "01 Double Whopper + 01 Khoai tây lớn + 01 Pepsi lớn.", ingredients: ["Double Whopper", "Khoai lớn", "Pepsi lớn"], sideOptions: ["Đổi sang Pepsi Zero"], inStock: true, isFeaturedCombo: true, isNew: true, soldCount: 215 },
    { id: "prod-28", code: "BK-CBF-28", name: "Combo Gia Đình Vui Vẻ (3-4 Người)", categoryId: "cat-combo-family", price: 389000, salePrice: 329000, image: IMG.bbq, description: "02 Whopper + 01 Chicken Burger + 02 Khoai lớn + 04 Gà rán + 03 Pepsi.", ingredients: ["3 Burger", "4 Gà rán", "2 Khoai lớn", "3 Pepsi"], sideOptions: ["Không kèm"], inStock: true, isFeaturedCombo: true, isNew: false, soldCount: 165 },
    { id: "prod-29", code: "BK-CBF-29", name: "Combo Tiệc Hoàng Gia (5 Người)", categoryId: "cat-combo-family", price: 549000, salePrice: 469000, image: IMG.double, description: "04 Burger tùy chọn + 06 Gà rán + 03 Khoai lớn + 06 Nuggets + 05 Pepsi.", ingredients: ["4 Burger", "6 Gà rán", "6 Nuggets", "3 Khoai", "5 Pepsi"], sideOptions: ["Không kèm"], inStock: true, isFeaturedCombo: true, isNew: true, soldCount: 88 },
    { id: "prod-30", code: "BK-PRM-30", name: "Deal Sốc: 2 Cheeseburger + 2 Pepsi", categoryId: "cat-promo", price: 168000, salePrice: 109000, image: IMG.cheese, description: "Ưu đãi cặp đôi chỉ 109.000 ₫ cho 2 Cheeseburger và 2 ly Pepsi.", ingredients: ["2 Cheeseburger", "2 Pepsi"], sideOptions: ["Không kèm"], inStock: true, isBestSeller: true, isFeaturedCombo: true, isNew: true, soldCount: 510 }
  ];

  products.forEach((p) =>
    batch.set(doc(db, "products", p.id), { ...p, isActive: true, createdAt: now })
  );

  const promotions = [
    { id: "promo-1", code: "KING20", title: "Giảm 20% tối đa 50.000 ₫", type: "percent", value: 20, minOrderValue: 100000, maxDiscount: 50000, startDate: "2025-01-01T00:00:00Z", endDate: "2028-12-31T23:59:59Z", usageLimit: 500, usedCount: 34, isActive: true },
    { id: "promo-2", code: "GIAM30K", title: "Giảm 30.000 ₫ cho đơn từ 150.000 ₫", type: "fixed", value: 30000, minOrderValue: 150000, maxDiscount: 30000, startDate: "2025-01-01T00:00:00Z", endDate: "2028-12-31T23:59:59Z", usageLimit: 300, usedCount: 19, isActive: true },
    { id: "promo-3", code: "WHOPPER50", title: "Giảm 50.000 ₫ cho đơn tiệc từ 300.000 ₫", type: "fixed", value: 50000, minOrderValue: 300000, maxDiscount: 50000, startDate: "2025-01-01T00:00:00Z", endDate: "2028-12-31T23:59:59Z", usageLimit: 200, usedCount: 8, isActive: true },
    { id: "promo-4", code: "CHAOBANMOI", title: "Giảm 15% cho thành viên mới", type: "percent", value: 15, minOrderValue: 60000, maxDiscount: 40000, startDate: "2025-01-01T00:00:00Z", endDate: "2028-12-31T23:59:59Z", usageLimit: 1000, usedCount: 120, isActive: true },
    { id: "promo-5", code: "TETCU2025", title: "Mã khuyến mãi cũ đã ngừng áp dụng", type: "fixed", value: 25000, minOrderValue: 100000, maxDiscount: 25000, startDate: "2025-01-01T00:00:00Z", endDate: "2025-02-15T23:59:59Z", usageLimit: 100, usedCount: 100, isActive: false }
  ];
  promotions.forEach((pr) => batch.set(doc(db, "promotions", pr.id), pr));

  const customers = Array.from({ length: 10 }, (_, idx) => ({
    id: `sample-cust-${idx + 1}`,
    uid: `sample-cust-${idx + 1}`,
    fullName: [
      "Nguyễn Minh Anh", "Trần Quốc Bảo", "Lê Hoàng Cẩm Tú", "Phạm Gia Huy",
      "Võ Ngọc Hân", "Đặng Tuấn Kiệt", "Hoàng Thùy Linh", "Bùi Đức Mạnh",
      "Đỗ Phương Thảo", "Ngô Thanh Tùng"
    ][idx],
    email: `khachhang${idx + 1}@example.com`,
    phone: `090123450${idx}`,
    role: "customer",
    isLocked: idx === 9,
    createdAt: new Date(Date.now() - (15 - idx) * 86400000).toISOString()
  }));
  customers.forEach((c) => batch.set(doc(db, "users", c.id), c));

  const statuses: OrderStatus[] = [
    "completed", "completed", "completed", "completed", "completed",
    "completed", "completed", "completed", "completed", "completed",
    "pending", "pending", "confirmed", "confirmed", "preparing",
    "preparing", "delivering", "delivering", "cancelled", "cancelled"
  ];

  statuses.forEach((status, i) => {
    const cust = customers[i % customers.length];
    const prodA = products[i % 10];
    const prodB = products[(i + 15) % products.length];
    const priceA = prodA.salePrice ?? prodA.price;
    const priceB = prodB.salePrice ?? prodB.price;
    const subtotal = priceA * 1 + priceB * 2;
    const shippingFee = subtotal >= 200000 ? 0 : 20000;
    const discountAmount = i % 3 === 0 ? 20000 : 0;
    const totalAmount = subtotal + shippingFee - discountAmount;
    const daysAgo = i % 7;
    const orderDate = new Date(Date.now() - daysAgo * 86400000).toISOString();

    batch.set(doc(db, "orders", `sample-order-${i + 1}`), {
      orderCode: `BK-2026-${String(101 + i)}`,
      userId: cust.uid,
      recipientName: cust.fullName,
      phone: cust.phone,
      address: `${20 + i} Lê Lợi, Quận 1, TP.HCM`,
      note: i % 2 === 0 ? "Lấy thêm tương ớt" : "",
      deliveryMethod: i % 4 === 0 ? "pickup" : "delivery",
      paymentMethod: (["COD", "MOMO", "VNPAY", "BANK"] as const)[i % 4],
      items: [
        { productId: prodA.id, code: prodA.code, name: prodA.name, image: prodA.image, unitPrice: priceA, quantity: 1, categoryId: prodA.categoryId },
        { productId: prodB.id, code: prodB.code, name: prodB.name, image: prodB.image, unitPrice: priceB, quantity: 2, categoryId: prodB.categoryId }
      ],
      subtotal,
      shippingFee,
      discountAmount,
      promoCode: discountAmount > 0 ? "KING20" : null,
      totalAmount,
      status,
      cancelReason: status === "cancelled" ? "Khách đổi ý hoặc đặt nhầm món" : "",
      createdAt: orderDate,
      updatedAt: orderDate
    });
  });

  batch.set(initRef, { seeded: true, seededAt: now });
  await batch.commit();
  return true;
}