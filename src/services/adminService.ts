import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  updateDoc,
  where
} from "firebase/firestore";
import { db } from "./firebase";
import { Category, OrderStatus, Product, Promotion } from "../types";

// Nén ảnh bằng Canvas thành Data URL (< 450KB) để lưu trực tiếp vào Firestore (tương thích gói Spark miễn phí)
export async function uploadProductImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Không thể đọc file ảnh."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("File không phải hình ảnh hợp lệ."));
      img.onload = () => {
        const maxWidth = 600;
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        if (!ctx) return reject(new Error("Trình duyệt không hỗ trợ xử lý ảnh."));
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL("image/jpeg", 0.72);
        if (dataUrl.length > 450000) {
          return reject(new Error("Ảnh sau nén vẫn quá lớn, vui lòng chọn ảnh nhẹ hơn hoặc dán URL."));
        }
        resolve(dataUrl);
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

// --- QUẢN LÝ SẢN PHẨM ---
export async function createProduct(data: Omit<Product, "id" | "createdAt" | "soldCount">) {
  await addDoc(collection(db, "products"), {
    ...data,
    soldCount: 0,
    createdAt: new Date().toISOString()
  });
}

export async function updateProduct(id: string, data: Partial<Product>) {
  await updateDoc(doc(db, "products", id), data);
}

export async function deleteProduct(id: string) {
  await deleteDoc(doc(db, "products", id));
}

// --- QUẢN LÝ DANH MỤC ---
export async function createCategory(data: Omit<Category, "id">) {
  await addDoc(collection(db, "categories"), data);
}

export async function updateCategory(id: string, data: Partial<Category>) {
  await updateDoc(doc(db, "categories", id), data);
}

export async function deleteCategorySafely(categoryId: string) {
  const prodSnap = await getDocs(
    query(collection(db, "products"), where("categoryId", "==", categoryId))
  );
  if (!prodSnap.empty) {
    throw new Error(
      `Danh mục này đang chứa ${prodSnap.size} sản phẩm. Vui lòng chuyển các sản phẩm sang danh mục khác trước khi xóa!`
    );
  }
  await deleteDoc(doc(db, "categories", categoryId));
}

// --- QUẢN LÝ ĐƠN HÀNG ---
export async function updateOrderStatus(orderId: string, status: OrderStatus, cancelReason = "") {
  const payload: { status: OrderStatus; updatedAt: string; cancelReason?: string } = {
    status,
    updatedAt: new Date().toISOString()
  };
  if (status === "cancelled") {
    payload.cancelReason = cancelReason.trim() || "Quản trị viên hủy đơn";
  }
  await updateDoc(doc(db, "orders", orderId), payload);
}

// --- QUẢN LÝ KHÁCH HÀNG ---
export async function toggleCustomerLock(uid: string, isLocked: boolean) {
  await updateDoc(doc(db, "users", uid), { isLocked });
}

// --- QUẢN LÝ KHUYẾN MÃI ---
export async function createPromotion(data: Omit<Promotion, "id" | "usedCount">) {
  await addDoc(collection(db, "promotions"), {
    ...data,
    code: data.code.trim().toUpperCase(),
    usedCount: 0
  });
}

export async function updatePromotion(id: string, data: Partial<Promotion>) {
  const payload = { ...data };
  if (payload.code) payload.code = payload.code.trim().toUpperCase();
  await updateDoc(doc(db, "promotions", id), payload);
}