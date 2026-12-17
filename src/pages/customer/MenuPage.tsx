import React, { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { collection, getDocs, orderBy, query, where } from "firebase/firestore";
import { Search } from "lucide-react";
import { db } from "../../services/firebase";
import { Category, Product } from "../../types";
import { ProductCard } from "../../components/customer/ProductCard";
import toast from "react-hot-toast";

export const MenuPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const [keyword, setKeyword] = useState("");
  const [selectedCat, setSelectedCat] = useState(searchParams.get("cat") || "all");
  const [priceRange, setPriceRange] = useState<"all" | "under70" | "70to130" | "over130">("all");
  const [sortBy, setSortBy] = useState<"popular" | "price-asc" | "price-desc" | "newest">("popular");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [catSnap, prodSnap] = await Promise.all([
          getDocs(query(collection(db, "categories"), where("isVisible", "==", true), orderBy("orderIndex", "asc"))),
          getDocs(query(collection(db, "products"), where("isActive", "==", true)))
        ]);
        setCategories(catSnap.docs.map((d) => ({ id: d.id, ...d.data() } as Category)));
        setProducts(prodSnap.docs.map((d) => ({ id: d.id, ...d.data() } as Product)));
      } catch {
        toast.error("Lỗi khi tải thực đơn từ cơ sở dữ liệu.");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleCatChange = (catId: string) => {
    setSelectedCat(catId);
    if (catId === "all") setSearchParams({});
    else setSearchParams({ cat: catId });
  };

  const filteredProducts = useMemo(() => {
    const kw = keyword.trim().toLowerCase();
    const list = products.filter((p) => {
      const actualPrice = p.salePrice && p.salePrice > 0 ? p.salePrice : p.price;
      const matchCat = selectedCat === "all" || p.categoryId === selectedCat;
      const matchKw =
        !kw ||
        p.name.toLowerCase().includes(kw) ||
        p.code.toLowerCase().includes(kw) ||
        p.description.toLowerCase().includes(kw);

      let matchPrice = true;
      if (priceRange === "under70") matchPrice = actualPrice < 70000;
      else if (priceRange === "70to130") matchPrice = actualPrice >= 70000 && actualPrice <= 130000;
      else if (priceRange === "over130") matchPrice = actualPrice > 130000;

      return matchCat && matchKw && matchPrice;
    });

    list.sort((a, b) => {
      const pa = a.salePrice || a.price;
      const pb = b.salePrice || b.price;
      if (sortBy === "price-asc") return pa - pb;
      if (sortBy === "price-desc") return pb - pa;
      if (sortBy === "newest") return b.createdAt.localeCompare(a.createdAt);
      return (b.soldCount || 0) - (a.soldCount || 0);
    });

    return list;
  }, [products, keyword, selectedCat, priceRange, sortBy]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-3xl font-black text-bk-brown">THỰC ĐƠN BURGER KING</h1>
        <p className="text-sm text-bk-brown/70 mt-1">
          Lựa chọn hơn 30 món burger nướng lửa, gà rán, khoai tây và combo hấp dẫn
        </p>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-bk-brown/10 shadow-sm mb-6 grid grid-cols-1 md:grid-cols-4 gap-3">
        <div className="md:col-span-2 relative">
          <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-bk-brown/50" />
          <input
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="Tìm theo tên món (VD: Whopper, gà rán, Pepsi...)"
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-bk-brown/20 focus:border-bk-red outline-none text-sm"
          />
        </div>

        <select
          value={priceRange}
          onChange={(e) => setPriceRange(e.target.value as typeof priceRange)}
          className="px-3.5 py-2.5 rounded-xl border border-bk-brown/20 text-sm font-medium outline-none focus:border-bk-red"
        >
          <option value="all">Khoảng giá: Tất cả</option>
          <option value="under70">Dưới 70.000 ₫</option>
          <option value="70to130">Từ 70.000 ₫ – 130.000 ₫</option>
          <option value="over130">Trên 130.000 ₫</option>
        </select>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
          className="px-3.5 py-2.5 rounded-xl border border-bk-brown/20 text-sm font-medium outline-none focus:border-bk-red"
        >
          <option value="popular">Sắp xếp: Bán chạy nhất</option>
          <option value="price-asc">Giá: Thấp đến cao</option>
          <option value="price-desc">Giá: Cao đến thấp</option>
          <option value="newest">Mới nhất</option>
        </select>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-3 mb-6">
        <button
          onClick={() => handleCatChange("all")}
          className={`px-4 py-2 rounded-full text-sm font-bold whitespace-nowrap transition-colors ${
            selectedCat === "all"
              ? "bg-bk-red text-white"
              : "bg-white text-bk-brown border border-bk-brown/15 hover:border-bk-red"
          }`}
        >
          Tất cả ({products.length})
        </button>
        {categories.map((c) => (
          <button
            key={c.id}
            onClick={() => handleCatChange(c.id)}
            className={`px-4 py-2 rounded-full text-sm font-bold whitespace-nowrap transition-colors ${
              selectedCat === c.id
                ? "bg-bk-red text-white"
                : "bg-white text-bk-brown border border-bk-brown/15 hover:border-bk-red"
            }`}
          >
            {c.name}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="py-16 text-center font-bold">Đang tải danh sách món ăn...</div>
      ) : filteredProducts.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-bk-brown/10">
          <p className="font-bold text-lg">Không tìm thấy sản phẩm nào phù hợp</p>
          <button
            onClick={() => {
              setKeyword("");
              setPriceRange("all");
              handleCatChange("all");
            }}
            className="mt-4 bk-btn-orange px-5 py-2 text-sm"
          >
            Xóa bộ lọc
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {filteredProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
};