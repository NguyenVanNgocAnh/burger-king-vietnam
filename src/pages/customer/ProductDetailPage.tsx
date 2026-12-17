import React, { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { collection, doc, getDoc, getDocs, limit, query, where } from "firebase/firestore";
import { Minus, Plus, ShoppingCart, Zap, ArrowLeft } from "lucide-react";
import { db } from "../../services/firebase";
import { Product } from "../../types";
import { formatVND } from "../../utils/format";
import { useCart } from "../../hooks/useCart";
import { ProductCard } from "../../components/customer/ProductCard";
import toast from "react-hot-toast";

export const ProductDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [selectedSide, setSelectedSide] = useState("");
  const [note, setNote] = useState("");

  useEffect(() => {
    const fetchDetail = async () => {
      if (!id) return;
      setLoading(true);
      try {
        const snap = await getDoc(doc(db, "products", id));
        if (!snap.exists()) {
          setProduct(null);
          return;
        }
        const prodData = { id: snap.id, ...snap.data() } as Product;
        setProduct(prodData);
        setSelectedSide(prodData.sideOptions?.[0] || "");
        setQuantity(1);
        setNote("");

        const relSnap = await getDocs(
          query(
            collection(db, "products"),
            where("categoryId", "==", prodData.categoryId),
            where("isActive", "==", true),
            limit(5)
          )
        );
        setRelated(
          relSnap.docs
            .map((d) => ({ id: d.id, ...d.data() } as Product))
            .filter((p) => p.id !== prodData.id)
            .slice(0, 4)
        );
      } catch {
        toast.error("Không thể tải chi tiết sản phẩm.");
      } finally {
        setLoading(false);
      }
    };
    fetchDetail();
  }, [id]);

  if (loading) {
    return <div className="max-w-7xl mx-auto px-4 py-20 text-center font-bold">Đang tải sản phẩm...</div>;
  }

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-black mb-3">Không tìm thấy sản phẩm</h1>
        <Link to="/thuc-don" className="bk-btn-primary px-6 py-2.5 inline-block">
          Quay lại thực đơn
        </Link>
      </div>
    );
  }

  const hasDiscount = Boolean(product.salePrice && product.salePrice > 0 && product.salePrice < product.price);
  const actualPrice = hasDiscount ? product.salePrice! : product.price;

  const handleBuyNow = () => {
    if (!product.inStock) return;
    addToCart(product, quantity, selectedSide, note);
    navigate("/thanh-toan");
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-1.5 text-sm font-bold text-bk-brown/70 hover:text-bk-red mb-6"
      >
        <ArrowLeft className="w-4 h-4" /> Quay lại
      </button>

      <div className="bg-white rounded-3xl p-6 md:p-8 border border-bk-brown/10 shadow-sm grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="rounded-2xl overflow-hidden bg-bk-creamLight relative">
          <img
            src={product.image}
            alt={product.name}
            className={`w-full h-[340px] md:h-[440px] object-cover ${!product.inStock ? "grayscale opacity-70" : ""}`}
          />
          {!product.inStock && (
            <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
              <span className="bg-gray-900 text-white px-6 py-2.5 rounded-full font-black text-lg">
                TẠM HẾT HÀNG
              </span>
            </div>
          )}
        </div>

        <div className="flex flex-col">
          <span className="text-xs font-bold text-bk-brown/60 uppercase tracking-wider">
            Mã món: {product.code}
          </span>
          <h1 className="text-3xl font-black text-bk-brown mt-1">{product.name}</h1>

          <div className="flex items-baseline gap-3 mt-4">
            <span className="text-3xl font-black text-bk-red">{formatVND(actualPrice)}</span>
            {hasDiscount && (
              <span className="text-lg text-gray-400 line-through">{formatVND(product.price)}</span>
            )}
          </div>

          <p className="text-sm text-bk-brown/80 mt-4 leading-relaxed">{product.description}</p>

          {product.ingredients?.length > 0 && (
            <div className="mt-5">
              <h3 className="text-xs font-extrabold uppercase text-bk-brown/60 mb-2">Thành phần món ăn</h3>
              <div className="flex flex-wrap gap-2">
                {product.ingredients.map((ing, idx) => (
                  <span key={idx} className="bg-bk-cream text-bk-brown text-xs font-bold px-3 py-1 rounded-full">
                    {ing}
                  </span>
                ))}
              </div>
            </div>
          )}

          {product.sideOptions && product.sideOptions.length > 0 && (
            <div className="mt-5">
              <label className="block text-sm font-bold mb-2">Tùy chọn món ăn kèm / Sốt</label>
              <div className="flex flex-wrap gap-2">
                {product.sideOptions.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setSelectedSide(opt)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors ${
                      selectedSide === opt
                        ? "bg-bk-brown text-white border-bk-brown"
                        : "bg-white text-bk-brown border-bk-brown/20 hover:border-bk-red"
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="mt-5">
            <label className="block text-sm font-bold mb-1.5">Ghi chú riêng cho món ăn</label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Ví dụ: Không lấy hành tây, ít tương cà..."
              className="w-full px-4 py-2.5 rounded-xl border border-bk-brown/20 focus:border-bk-red outline-none text-sm"
            />
          </div>

          <div className="mt-6 pt-5 border-t border-bk-brown/10 flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center border border-bk-brown/20 rounded-full bg-bk-creamLight px-2 py-1">
              <button
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="p-2 text-bk-brown hover:text-bk-red"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="px-4 font-black text-base">{quantity}</span>
              <button
                onClick={() => setQuantity((q) => q + 1)}
                className="p-2 text-bk-brown hover:text-bk-red"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <button
              disabled={!product.inStock}
              onClick={() => addToCart(product, quantity, selectedSide, note)}
              className="flex-1 bk-btn-orange py-3.5 px-5 inline-flex items-center justify-center gap-2 text-sm disabled:opacity-50"
            >
              <ShoppingCart className="w-4 h-4" /> Thêm vào giỏ hàng
            </button>

            <button
              disabled={!product.inStock}
              onClick={handleBuyNow}
              className="flex-1 bk-btn-primary py-3.5 px-5 inline-flex items-center justify-center gap-2 text-sm"
            >
              <Zap className="w-4 h-4" /> Mua ngay
            </button>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-14">
          <h2 className="text-2xl font-black mb-6">SẢN PHẨM LIÊN QUAN</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};