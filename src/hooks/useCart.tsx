import React, { createContext, useContext, useEffect, useState } from "react";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "../services/firebase";
import { CartItem, Product } from "../types";
import { useAuth } from "./useAuth";
import toast from "react-hot-toast";

interface CartContextValue {
  items: CartItem[];
  totalCount: number;
  subtotal: number;
  addToCart: (product: Product, quantity?: number, selectedSide?: string, note?: string) => void;
  updateQuantity: (cartItemId: string, quantity: number) => void;
  removeItem: (cartItemId: string) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);
const LS_CART_KEY = "bk_guest_cart";

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { firebaseUser } = useAuth();
  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(LS_CART_KEY) || "[]");
    } catch {
      return [];
    }
  });

  useEffect(() => {
    const syncCart = async () => {
      if (!firebaseUser) return;
      try {
        const cartRef = doc(db, "carts", firebaseUser.uid);
        const snap = await getDoc(cartRef);
        if (snap.exists() && Array.isArray(snap.data().items)) {
          const serverItems = snap.data().items as CartItem[];
          if (serverItems.length > 0) {
            setItems(serverItems);
            localStorage.setItem(LS_CART_KEY, JSON.stringify(serverItems));
          }
        }
      } catch (err) {
        console.error("Lỗi đồng bộ giỏ hàng:", err);
      }
    };
    syncCart();
  }, [firebaseUser]);

  const persistCart = async (nextItems: CartItem[]) => {
    setItems(nextItems);
    localStorage.setItem(LS_CART_KEY, JSON.stringify(nextItems));
    if (firebaseUser) {
      try {
        await setDoc(doc(db, "carts", firebaseUser.uid), {
          items: nextItems,
          updatedAt: new Date().toISOString()
        });
      } catch (err) {
        console.error("Không thể lưu giỏ hàng lên Firestore:", err);
      }
    }
  };

  const addToCart = (product: Product, quantity = 1, selectedSide = "", note = "") => {
    if (!product.inStock || !product.isActive) {
      toast.error("Sản phẩm này hiện đã hết hàng hoặc ngừng bán!");
      return;
    }

    const unitPrice = product.salePrice && product.salePrice > 0 ? product.salePrice : product.price;
    const cartItemId = `${product.id}_${selectedSide}_${note.trim()}`;

    const existing = items.find((i) => i.cartItemId === cartItemId);
    const next = existing
      ? items.map((i) => (i.cartItemId === cartItemId ? { ...i, quantity: i.quantity + quantity } : i))
      : [
          ...items,
          {
            cartItemId,
            productId: product.id,
            code: product.code,
            name: product.name,
            image: product.image,
            unitPrice,
            quantity,
            selectedSide,
            note: note.trim()
          }
        ];

    persistCart(next);
    toast.success(`Đã thêm "${product.name}" vào giỏ hàng!`);
  };

  const updateQuantity = (cartItemId: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(cartItemId);
      return;
    }
    const next = items.map((i) => (i.cartItemId === cartItemId ? { ...i, quantity } : i));
    persistCart(next);
  };

  const removeItem = (cartItemId: string) => {
    persistCart(items.filter((i) => i.cartItemId !== cartItemId));
  };

  const clearCart = () => {
    persistCart([]);
  };

  const totalCount = items.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal = items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);

  return (
    <CartContext.Provider value={{ items, totalCount, subtotal, addToCart, updateQuantity, removeItem, clearCart }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart phải dùng bên trong CartProvider");
  return ctx;
};