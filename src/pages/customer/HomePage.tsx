import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { collection, getDocs, query, where } from "firebase/firestore";
import { Flame, ArrowRight, Sparkles, Tag, Truck, Clock } from "lucide-react";
import { db } from "../../services/firebase";
import { Product } from "../../types";
import { ProductCard } from "../../components/customer/ProductCard";
import toast from "react-hot-toast";

export const HomePage: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const q = query(collection(db, "products"), where("isActive", "==", true));
        const snap = await getDocs(q);
        setProducts(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Product)));
      } catch {
        toast.error("Không thể tải dữ liệu thực đơn từ Firebase.");
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const bestSellers = products.filter((p) => p.isBestSeller).slice(0, 4);
  const featuredCombos = products.filter((p) => p.isFeaturedCombo).slice(0, 4);
  const newProducts = products.filter((p) => p.isNew).slice(0, 4);

  return (
    <div>
      <section className="bg-bk-brown text-bk-cream relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 py-12 md:py-16 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div className="space-y-5 z-10">
            <span className="inline-flex items-center gap-1.5 bg-bk-red text-white px-4 py-1.5 rounded-full text-xs font-extrabold uppercase tracking-wider">
              <Flame className="w-4 h-4" /> Nướng lửa trực tiếp 100% bò Úc
            </span>
            <h1 className="text-4xl md:text-5xl font-black leading-tight text-white">
              WHOPPER ĐẬM VỊ <br />
              <span className="text-bk-orange">THỎA CƠN THÈM NGAY!</span>
            </h1>
            <p className="text-bk-cream/85 text-base max-w-lg">
              Thưởng thức những chiếc burger nướng lửa nóng hổi, khoai tây chiên vàng giòn và combo tiết kiệm đến 30%. Giao tận nơi trong 30 phút.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link to="/thuc-don" className="bk-btn-primary px-7 py-3.5 text-base inline-flex items-center gap-2">
                Đặt món ngay <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/khuyen-mai"
                className="bk-btn-orange px-6 py-3.5 text-base inline-flex items-center gap-2"
              >
                <Tag className="w-4 h-4" /> Xem khuyến mãi
              </Link>
            </div>
          </div>

          <div className="relative">
            <img
              src="https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=1000&q=80"
              alt="Whopper Burger King"
              className="w-full h-[340px] md:h-[420px] object-cover rounded-3xl border-4 border-bk-orange shadow-2xl"
            />
            <div className="absolute -bottom-4 left-6 bg-bk-red text-white px-5 py-3 rounded-2xl shadow-lg">
              <span className="block text-xs font-bold uppercase">Ưu đãi thành viên</span>
              <span className="text-lg font-black">Nhập mã KING20 (-20%)</span>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 mt-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-bk-brown/10 flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-bk-orange/20 flex items-center justify-center text-bk-red">
              <Flame className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm">Bò Nướng Lửa Tươi Ngon</h3>
              <p className="text-xs text-bk-brown/70">Chế biến nóng hổi ngay khi có đơn</p>
            </div>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-bk-brown/10 flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-bk-orange/20 flex items-center justify-center text-bk-red">
              <Truck className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm">Freeship Đơn Từ 200.000 ₫</h3>
              <p className="text-xs text-bk-brown/70">Hoặc nhận trực tiếp tại cửa hàng</p>
            </div>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-bk-brown/10 flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-bk-orange/20 flex items-center justify-center text-bk-red">
              <Clock className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm">Mở Cửa 09:00 – 22:30</h3>
              <p className="text-xs text-bk-brown/70">Phục vụ xuyên suốt các ngày trong tuần</p>
            </div>
          </div>
        </div>
      </section>

      {loading ? (
        <div className="max-w-7xl mx-auto px-4 py-16 text-center font-bold text-bk-brown/70">
          Đang tải thực đơn Burger King...
        </div>
      ) : (
        <div className="max-w-7xl mx-auto px-4 space-y-14 mt-14">
          <section>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl md:text-3xl font-black flex items-center gap-2">
                <Flame className="w-7 h-7 text-bk-red" /> MÓN ĂN BÁN CHẠY
              </h2>
              <Link to="/thuc-don" className="text-sm font-bold text-bk-red hover:underline">
                Xem tất cả →
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {bestSellers.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>

          <section>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl md:text-3xl font-black flex items-center gap-2">
                <Tag className="w-7 h-7 text-bk-orange" /> COMBO NỔI BẬT
              </h2>
              <Link to="/thuc-don?cat=cat-combo-solo" className="text-sm font-bold text-bk-red hover:underline">
                Xem tất cả combo →
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {featuredCombos.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>

          <section>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl md:text-3xl font-black flex items-center gap-2">
                <Sparkles className="w-7 h-7 text-emerald-600" /> SẢN PHẨM MỚI
              </h2>
              <Link to="/thuc-don" className="text-sm font-bold text-bk-red hover:underline">
                Khám phá thêm →
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {newProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
};