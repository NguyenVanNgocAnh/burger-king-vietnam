export type UserRole = "customer" | "admin";

export interface UserProfile {
  uid: string;
  fullName: string;
  email: string;
  phone: string;
  role: UserRole;
  isLocked: boolean;
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  isVisible: boolean;
  orderIndex: number;
}

export interface Product {
  id: string;
  code: string;
  name: string;
  image: string;
  categoryId: string;
  price: number;
  salePrice?: number | null;
  description: string;
  ingredients: string[];
  sideOptions?: string[];
  inStock: boolean;
  isActive: boolean;
  isBestSeller?: boolean;
  isNew?: boolean;
  isFeaturedCombo?: boolean;
  soldCount: number;
  createdAt: string;
}

export interface CartItem {
  cartItemId: string;
  productId: string;
  code: string;
  name: string;
  image: string;
  unitPrice: number;
  quantity: number;
  selectedSide?: string;
  note?: string;
}

export interface Address {
  id: string;
  userId: string;
  recipientName: string;
  phone: string;
  fullAddress: string;
  isDefault: boolean;
}

export type DeliveryMethod = "delivery" | "pickup";
export type PaymentMethod = "COD" | "BANK" | "MOMO" | "VNPAY";

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "preparing"
  | "delivering"
  | "completed"
  | "cancelled";

export interface OrderItem {
  productId: string;
  code: string;
  name: string;
  image: string;
  unitPrice: number;
  quantity: number;
  selectedSide?: string;
  note?: string;
  categoryId: string;
}

export interface Order {
  id: string;
  orderCode: string;
  userId: string;
  recipientName: string;
  phone: string;
  address: string;
  note: string;
  deliveryMethod: DeliveryMethod;
  paymentMethod: PaymentMethod;
  paymentNote?: string;
  items: OrderItem[];
  subtotal: number;
  shippingFee: number;
  discountAmount: number;
  promoCode?: string | null;
  totalAmount: number;
  status: OrderStatus;
  cancelReason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Promotion {
  id: string;
  code: string;
  title: string;
  type: "percent" | "fixed";
  value: number;
  minOrderValue: number;
  maxDiscount: number;
  startDate: string;
  endDate: string;
  usageLimit: number;
  usedCount: number;
  isActive: boolean;
}

export interface Review {
  id: string;
  productId: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface StoreSettings {
  id: string;
  storeName: string;
  hotline: string;
  email: string;
  address: string;
  openHours: string;
  shippingFeeStandard: number;
  freeShipThreshold: number;
  seeded?: boolean;
}