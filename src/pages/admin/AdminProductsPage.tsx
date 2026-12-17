import React, { useEffect, useMemo, useState } from "react";
import { collection, onSnapshot, orderBy, query } from "firebase/firestore";
import { Plus, Pencil, Trash2, Search, Upload } from "lucide-react";
import { db } from "../../services/firebase";
import {
  createProduct,
  deleteProduct,
  updateProduct,
  uploadProductImage
} from "../../services/adminService";
import { Category, Product } from "../../types";
import { formatVND } from "../../utils/format";
import toast from "react-hot-toast";

export const AdminProductsPage: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [keyword, setKeyword] = useState("");
  const [catFilter, setCatFilter] = useState("all");

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [uploading, setUploading] = useState(false);

  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [price, setPrice] = useState(0);
  const [salePrice, setSalePrice] = useState<string>("");
  const [image, setImage] = useState("");
  const [description, setDescription] = useState("");
  const [ingredientsText, setIngredientsText] = useState("");
  const [inStock, setInStock] = useState(true);
  const [isActive, setIsActive] = useState(true);
  const [isBestSeller, setIsBestSeller] = useState(false);

  useEffect(() => {
    const u1 = onSnapshot(collection(db, "products"), (s) =>
      setProducts(s.docs.map((d) => ({ id: d.id, ...d.data() } as Product)))
    );
    const u2 = onSnapshot(query(collection(db, "categories"), orderBy("orderIndex", "asc")), (s) =>
      setCategories(s.docs.map((d) => ({ id: d.id, ...d.data() } as Category)))
    );
    return () => {
      u1();
      u2();
    };
  }, []);

  const filtered = useMemo(() => {
    const kw = keyword.trim().toLowerCase();
    return products.filter(
      (p) =>
        (catFilter === "all" || p.categoryId === catFilter) &&
        (!kw || p.name.toLowerCase().includes(kw) || p.code.toLowerCase().includes(kw))
    );
  }, [products, keyword, catFilter]);

  const openCreate = () => {
    setEditing(null);
    setCode(`BK-${Math.floor(100 + Math.random() * 900)}`);
    setName("");
    setCategoryId(categories[0]?.id || "");
    setPrice(89000);
    setSalePrice("");
    setImage("https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80");
    setDescription("");
    setIngredientsText("Bò nướng lửa, Xà lách, Phô mai");
    setInStock(true);
    setIsActive(true);
    setIsBestSeller(false);
    setModalOpen(true);
  };

  const openEdit = (p: Product) => {
    setEditing(p);
    setCode(p.code);
    setName(p.name);
    setCategoryId(p.categoryId);
    setPrice(p.price);
    setSalePrice(p.salePrice ? String(p.salePrice) : "");
    setImage(p.image);
    setDescription(p.description);
    setIngredientsText((p.ingredients || []).join(", "));
    setInStock(p.inStock);
    setIsActive(p.isActive);
    setIsBestSeller(Boolean(p.isBestSeller));
    setModalOpen(true);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadProductImage(file);
      setImage(url);
      toast.success("Đã nén và tải ảnh sản phẩm thành công!");
    } catch (err: unknown) {
      toast.error((err as Error).message || "Lỗi khi xử lý ảnh.");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !code.trim() || price <= 0) {
      toast.error("Vui lòng nhập đầy đủ mã, tên và giá bán hợp lệ!");
      return;
    }

    const payload = {
      code: code.trim().toUpperCase(),
      name: name.trim(),
      categoryId,
      price: Number(price),
      salePrice: salePrice.trim() ? Number(salePrice) : null,
      image: image.trim(),
      description: description.trim(),
      ingredients: ingredientsText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      inStock,
      isActive,
      isBestSeller
    };

    try {
      if (editing) {
        await updateProduct(editing.id, payload);
        toast.success("Đã cập nhật sản phẩm!");
      } else {
        await createProduct(payload);
        toast.success("Đã thêm sản phẩm mới!");
      }
      setModalOpen(false);
    } catch {
      toast.error("Không thể lưu sản phẩm.");
    }
  };

  const handleDelete = async (p: Product) => {
    if (!window.confirm(`Xác nhận xóa vĩnh viễn sản phẩm "${p.name}"?`)) return;
    try {
      await deleteProduct(p.id);
      toast.success("Đã xóa sản phẩm");
    } catch {
      toast.error("Lỗi khi xóa sản phẩm.");
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-black">QUẢN LÝ SẢN PHẨM ({products.length})</h1>
        <button onClick={openCreate} className="bk-btn-primary px-5 py-2.5 text-sm inline-flex items-center gap-2">
          <Plus className="w-4 h-4" /> Thêm sản phẩm
        </button>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-bk-brown/10 flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
          <input
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="Tìm theo mã hoặc tên sản phẩm..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-bk-brown/20 text-sm"
          />
        </div>
        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-bk-brown/20 text-sm"
        >
          <option value="all">Tất cả danh mục</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </div>

      <div className="bg-white rounded-2xl border border-bk-brown/10 overflow-x-auto shadow-sm">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-bk-brown/10 bg-bk-creamLight text-bk-brown/70 uppercase">
              <th className="p-3">Sản phẩm</th>
              <th className="p-3">Danh mục</th>
              <th className="p-3">Giá bán / KM</th>
              <th className="p-3">Kho hàng</th>
              <th className="p-3">Kinh doanh</th>
              <th className="p-3 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((p) => {
              const catName = categories.find((c) => c.id === p.categoryId)?.name || "—";
              return (
                <tr key={p.id} className="border-b border-bk-brown/5 hover:bg-bk-creamLight/40">
                  <td className="p-3">
                    <div className="flex items-center gap-3">
                      <img src={p.image} alt={p.name} className="w-12 h-12 rounded-xl object-cover" />
                      <div>
                        <p className="font-bold text-sm">{p.name}</p>
                        <span className="text-[11px] text-gray-500">{p.code} • Đã bán {p.soldCount || 0}</span>
                      </div>
                    </div>
                  </td>
                  <td className="p-3 font-medium">{catName}</td>
                  <td className="p-3">
                    <span className="font-bold text-bk-red block">{formatVND(p.salePrice || p.price)}</span>
                    {p.salePrice && <span className="line-through text-gray-400">{formatVND(p.price)}</span>}
                  </td>
                  <td className="p-3">
                    <button
                      onClick={() => updateProduct(p.id, { inStock: !p.inStock })}
                      className={`px-2.5 py-1 rounded-full font-bold ${
                        p.inStock ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                      }`}
                    >
                      {p.inStock ? "Còn hàng" : "Hết hàng"}
                    </button>
                  </td>
                  <td className="p-3">
                    <button
                      onClick={() => updateProduct(p.id, { isActive: !p.isActive })}
                      className={`px-2.5 py-1 rounded-full font-bold ${
                        p.isActive ? "bg-blue-100 text-blue-700" : "bg-gray-200 text-gray-700"
                      }`}
                    >
                      {p.isActive ? "Đang bán" : "Ngừng bán"}
                    </button>
                  </td>
                  <td className="p-3 text-right space-x-2">
                    <button onClick={() => openEdit(p)} className="p-2 rounded-lg bg-bk-cream hover:bg-bk-orange/40">
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button onClick={() => handleDelete(p)} className="p-2 rounded-lg bg-red-50 text-bk-red hover:bg-red-100">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-3xl max-w-xl w-full p-6 max-h-[90vh] overflow-y-auto space-y-4"
          >
            <h2 className="text-xl font-black">{editing ? "Chỉnh sửa sản phẩm" : "Thêm sản phẩm mới"}</h2>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold block mb-1">Mã sản phẩm *</label>
                <input value={code} onChange={(e) => setCode(e.target.value)} className="w-full px-3 py-2 rounded-xl border text-sm" required />
              </div>
              <div>
                <label className="text-xs font-bold block mb-1">Danh mục *</label>
                <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="w-full px-3 py-2 rounded-xl border text-sm">
                  {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs font-bold block mb-1">Tên sản phẩm *</label>
              <input value={name} onChange={(e) => setName(e.target.value)} className="w-full px-3 py-2 rounded-xl border text-sm" required />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold block mb-1">Giá bán (VNĐ) *</label>
                <input type="number" value={price} onChange={(e) => setPrice(Number(e.target.value))} className="w-full px-3 py-2 rounded-xl border text-sm" required />
              </div>
              <div>
                <label className="text-xs font-bold block mb-1">Giá khuyến mãi (bỏ trống nếu không giảm)</label>
                <input type="number" value={salePrice} onChange={(e) => setSalePrice(e.target.value)} className="w-full px-3 py-2 rounded-xl border text-sm" />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold block mb-1">Hình ảnh (Dán URL hoặc chọn file từ máy)</label>
              <div className="flex gap-2">
                <input value={image} onChange={(e) => setImage(e.target.value)} className="flex-1 px-3 py-2 rounded-xl border text-sm" required />
                <label className="px-3 py-2 rounded-xl bg-bk-cream font-bold text-xs cursor-pointer inline-flex items-center gap-1">
                  <Upload className="w-3.5 h-3.5" /> {uploading ? "Đang xử lý..." : "Chọn ảnh"}
                  <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
                </label>
              </div>
            </div>

            <div>
              <label className="text-xs font-bold block mb-1">Thành phần (ngăn cách bằng dấu phẩy)</label>
              <input value={ingredientsText} onChange={(e) => setIngredientsText(e.target.value)} className="w-full px-3 py-2 rounded-xl border text-sm" />
            </div>

            <div>
              <label className="text-xs font-bold block mb-1">Mô tả chi tiết</label>
              <textarea rows={2} value={description} onChange={(e) => setDescription(e.target.value)} className="w-full px-3 py-2 rounded-xl border text-sm" />
            </div>

            <div className="flex flex-wrap gap-4 text-xs font-bold">
              <label className="flex items-center gap-1.5">
                <input type="checkbox" checked={inStock} onChange={(e) => setInStock(e.target.checked)} /> Còn hàng
              </label>
              <label className="flex items-center gap-1.5">
                <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} /> Đang kinh doanh
              </label>
              <label className="flex items-center gap-1.5">
                <input type="checkbox" checked={isBestSeller} onChange={(e) => setIsBestSeller(e.target.checked)} /> Món bán chạy
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setModalOpen(false)} className="px-5 py-2 rounded-full border text-sm font-bold">
                Hủy
              </button>
              <button type="submit" className="bk-btn-primary px-6 py-2 text-sm">
                {editing ? "Lưu cập nhật" : "Tạo sản phẩm"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};