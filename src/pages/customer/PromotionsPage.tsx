import React, { useEffect, useState } from "react";
import { collection, getDocs, query, where } from "firebase/firestore";
import { Copy, Tag } from "lucide-react";
import { db } from "../../services/firebase";
import { Product, Promotion } from "../../types";
import { formatVND } from "../../utils/format";
import { ProductCard } from "../../components/customer/ProductCard";
import toast from "react-hot-toast";

export const PromotionsPage: React.FC = () => {
  const [promos, setPromos] = useState<Promotion[]>([]);
  const [saleProducts, setSaleProducts] = useState<Product[]>([]);

  useEffect(() => {
    const load = async () => {
      const [pSnap, prodSnap] = await Promise.all([
        getDocs(query(collection(db, "promotions"), where("isActive", "==", true))),
        getDocs(query(collection(db, "products"), where("isActive", "==", true)))
      ]);
      setPromos(pSnap.docs.map((d) => ({ id: d.id, ...d.data() } as Promotion)));
      const all = prodSnap.docs.map((d) => ({ id: d.id, ...d.data() } as Product));
      setSaleProducts(all.filter((p) => p.salePrice && p.salePrice < p.price));
    };
    load();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-12">
      <div>
        <h1 className="text-3xl font-black mb-2">MÃ KHUYẾN MÃI ĐANG ÁP DỤNG</h1>
        <p className="text-sm text-bk-brown/70 mb-6">Sao chép mã ưu đãi để nhập tại bước thanh toán</p>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {promos.map((pr) => (
            <div
              key={pr.id}
              className="bg-white rounded-2xl p-5 border-2 border-dashed border-bk-orange flex flex-col justify-between gap-4"
            >
              <div>
                <span className="inline-flex items-center gap-1 text-xs font-black text-bk-red uppercase">
                  <Tag className="w-3.5 h-3.5" /> {pr.code}
                </span>
                <h3 className="font-extrabold text-base mt-1">{pr.title}</h3>
                <p className="text-xs text-bk-brown/70 mt-1">
                  Đơn tối thiểu: {formatVND(pr.minOrderValue)} • Lượt còn lại: {pr.usageLimit - pr.usedCount}
                </p>
              </div>
              <button
                onClick={() => {
                  navigator.clipboard?.writeText(pr.code);
                  toast.success(`Đã sao chép mã ${pr.code}!`);
                }}
                className="bk-btn-orange py-2 px-4 text-xs inline-flex items-center justify-center gap-1.5"
              >
                <Copy className="w-3.5 h-3.5" /> Sao chép mã {pr.code}
              </button>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h2 className="text-2xl font-black mb-5">SẢN PHẨM ĐANG GIẢM GIÁ</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {saleProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </div>
    </div>
  );
};