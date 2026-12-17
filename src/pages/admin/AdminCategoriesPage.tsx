import React, { useEffect, useState } from "react";
import { collection, onSnapshot, orderBy, query } from "firebase/firestore";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { db } from "../../services/firebase";
import { createCategory, deleteCategorySafely, updateCategory } from "../../services/adminService";
import { Category, Product } from "../../types";
import toast from "react-hot-toast";

export const AdminCategoriesPage: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [keyword, setKeyword] = useState("");

  const [editing, setEditing] = useState<Category | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [orderIndex, setOrderIndex] = useState(1);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const u1 = onSnapshot(query(collection(db, "categories"), orderBy("orderIndex", "asc")), (s) =>
      setCategories(s.docs.map((d) => ({ id: d.id, ...d.data() } as Category)))
    );
    const u2 = onSnapshot(collection(db, "products"), (s) =>
      setProducts(s.docs.map((d) => ({ id: d.id, ...d.data() } as Product)))
    );
    return () => {
      u1();
      u2();
    };
  }, []);

  const resetForm = () => {
    setEditing(null);
    setName("");
    setDescription("");
    setOrderIndex(categories.length + 1);
    setIsVisible(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const slug = name
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/\s+/g, "-");

    try {
      if (editing) {
        await updateCategory(editing.id, { name: name.trim(), slug, description, orderIndex, isVisible });
        toast.success("Đã cập nhật danh mục!");
      } else {
        await createCategory({ name: name.trim(), slug, description, orderIndex, isVisible });
        toast.success("Đã thêm danh mục mới!");
      }
      resetForm();
    } catch {
      toast.error("Lỗi khi lưu danh mục.");
    }
  };

  const handleDelete = async (cat: Category) => {
    if (!window.confirm(`Xác nhận xóa danh mục "${cat.name}"?`)) return;
    try {
      await deleteCategorySafely(cat.id);
      toast.success("Đã xóa danh mục");
    } catch (err: unknown) {
      toast.error((err as Error).message);
    }
  };

  const filtered = categories.filter((c) => c.name.toLowerCase().includes(keyword.trim().toLowerCase()));

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-black">QUẢN LÝ DANH MỤC</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <form onSubmit={handleSave} className="bg-white rounded-2xl p-6 border border-bk-brown/10 space-y-3 h-fit">
          <h2 className="font-black text-base">{editing ? `Sửa: ${editing.name}` : "Thêm danh mục mới"}</h2>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Tên danh mục (VD: Burger bò)"
            className="w-full px-3.5 py-2 rounded-xl border text-sm"
            required
          />
          <input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Mô tả ngắn"
            className="w-full px-3.5 py-2 rounded-xl border text-sm"
          />
          <input
            type="number"
            value={orderIndex}
            onChange={(e) => setOrderIndex(Number(e.target.value))}
            placeholder="Thứ tự hiển thị"
            className="w-full px-3.5 py-2 rounded-xl border text-sm"
          />
          <label className="flex items-center gap-2 text-xs font-bold">
            <input type="checkbox" checked={isVisible} onChange={(e) => setIsVisible(e.target.checked)} /> Hiển thị ngoài thực đơn
          </label>
          <div className="flex gap-2">
            <button type="submit" className="bk-btn-primary px-5 py-2 text-xs inline-flex items-center gap-1">
              <Plus className="w-3.5 h-3.5" /> {editing ? "Lưu thay đổi" : "Thêm danh mục"}
            </button>
            {editing && (
              <button type="button" onClick={resetForm} className="px-4 py-2 rounded-full border text-xs font-bold">
                Hủy
              </button>
            )}
          </div>
        </form>

        <div className="lg:col-span-2 bg-white rounded-2xl p-5 border border-bk-brown/10 space-y-4">
          <input
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="Tìm kiếm danh mục..."
            className="w-full px-3.5 py-2 rounded-xl border text-sm"
          />
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b text-bk-brown/60 uppercase">
                <th className="py-2">Thứ tự</th>
                <th className="py-2">Tên danh mục</th>
                <th className="py-2">Số SP</th>
                <th className="py-2">Hiển thị</th>
                <th className="py-2 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((c) => {
                const count = products.filter((p) => p.categoryId === c.id).length;
                return (
                  <tr key={c.id} className="border-b border-bk-brown/5">
                    <td className="py-2.5 font-bold">#{c.orderIndex}</td>
                    <td className="py-2.5 font-bold text-sm">{c.name}</td>
                    <td className="py-2.5">{count} món</td>
                    <td className="py-2.5">
                      <button
                        onClick={() => updateCategory(c.id, { isVisible: !c.isVisible })}
                        className={`px-2.5 py-0.5 rounded-full font-bold ${
                          c.isVisible ? "bg-green-100 text-green-700" : "bg-gray-200 text-gray-600"
                        }`}
                      >
                        {c.isVisible ? "Hiển thị" : "Đang ẩn"}
                      </button>
                    </td>
                    <td className="py-2.5 text-right space-x-2">
                      <button
                        onClick={() => {
                          setEditing(c);
                          setName(c.name);
                          setDescription(c.description);
                          setOrderIndex(c.orderIndex);
                          setIsVisible(c.isVisible);
                        }}
                        className="p-1.5 rounded-lg bg-bk-cream"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(c)}
                        className="p-1.5 rounded-lg bg-red-50 text-bk-red"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};