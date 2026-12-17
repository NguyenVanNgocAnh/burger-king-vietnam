import React, { useEffect, useState } from "react";
import { collection, onSnapshot } from "firebase/firestore";
import { Plus, Pencil } from "lucide-react";
import { db } from "../../services/firebase";
import { createPromotion, updatePromotion } from "../../services/adminService";
import { Promotion } from "../../types";
import { formatVND } from "../../utils/format";
import toast from "react-hot-toast";

export const AdminPromotionsPage: React.FC = () => {
  const [promos, setPromos] = useState<Promotion[]>([]);
  const [editing, setEditing] = useState<Promotion | null>(null);

  const [code, setCode] = useState("");
  const [title, setTitle] = useState("");
  const [type, setType] = useState<"percent" | "fixed">("percent");
  const [value, setValue] = useState(15);
  const [minOrderValue, setMinOrderValue] = useState(100000);
  const [maxDiscount, setMaxDiscount] = useState(50000);
  const [startDate, setStartDate] = useState("2026-01-01");
  const [endDate, setEndDate] = useState("2027-12-31");
  const [usageLimit, setUsageLimit] = useState(200);
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    const unsub = onSnapshot(collection(db, "promotions"), (s) =>
      setPromos(s.docs.map((d) => ({ id: d.id, ...d.data() } as Promotion)))
    );
    return () => unsub();
  }, []);

  const resetForm = () => {
    setEditing(null);
    setCode("");
    setTitle("");
    setType("percent");
    setValue(15);
    setMinOrderValue(100000);
    setMaxDiscount(50000);
    setUsageLimit(200);
    setIsActive(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim() || !title.trim() || value <= 0) {
      toast.error("Vui lòng nhập đầy đủ thông tin mã khuyến mãi!");
      return;
    }

    const payload = {
      code: code.trim().toUpperCase(),
      title: title.trim(),
      type,
      value: Number(value),
      minOrderValue: Number(minOrderValue),
      maxDiscount: Number(maxDiscount),
      startDate: new Date(startDate).toISOString(),
      endDate: new Date(endDate + "T23:59:59").toISOString(),
      usageLimit: Number(usageLimit),
      isActive
    };

    try {
      if (editing) {
        await updatePromotion(editing.id, payload);
        toast.success("Đã cập nhật mã khuyến mãi!");
      } else {
        await createPromotion(payload);
        toast.success("Đã tạo mã khuyến mãi mới!");
      }
      resetForm();
    } catch {
      toast.error("Lỗi khi lưu khuyến mãi.");
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-black">QUẢN LÝ KHUYẾN MÃI</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <form onSubmit={handleSave} className="bg-white rounded-2xl p-5 border border-bk-brown/10 space-y-3 text-xs h-fit">
          <h2 className="font-black text-base">{editing ? `Sửa mã ${editing.code}` : "Tạo mã giảm giá mới"}</h2>
          <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="Mã code (VD: KING25)" className="w-full px-3 py-2 rounded-xl border uppercase" required />
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Mô tả chương trình" className="w-full px-3 py-2 rounded-xl border" required />
          <div className="grid grid-cols-2 gap-2">
            <select value={type} onChange={(e) => setType(e.target.value as "percent" | "fixed")} className="px-3 py-2 rounded-xl border">
              <option value="percent">Giảm theo %</option>
              <option value="fixed">Giảm tiền cố định</option>
            </select>
            <input type="number" value={value} onChange={(e) => setValue(Number(e.target.value))} placeholder="Giá trị" className="px-3 py-2 rounded-xl border" required />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="font-bold block mb-1">Đơn tối thiểu</label>
              <input type="number" value={minOrderValue} onChange={(e) => setMinOrderValue(Number(e.target.value))} className="w-full px-3 py-2 rounded-xl border" />
            </div>
            <div>
              <label className="font-bold block mb-1">Giảm tối đa</label>
              <input type="number" value={maxDiscount} onChange={(e) => setMaxDiscount(Number(e.target.value))} className="w-full px-3 py-2 rounded-xl border" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="font-bold block mb-1">Ngày bắt đầu</label>
              <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="w-full px-3 py-2 rounded-xl border" />
            </div>
            <div>
              <label className="font-bold block mb-1">Ngày kết thúc</label>
              <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="w-full px-3 py-2 rounded-xl border" />
            </div>
          </div>
          <div>
            <label className="font-bold block mb-1">Giới hạn lượt sử dụng</label>
            <input type="number" value={usageLimit} onChange={(e) => setUsageLimit(Number(e.target.value))} className="w-full px-3 py-2 rounded-xl border" />
          </div>
          <label className="flex items-center gap-2 font-bold">
            <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} /> Đang kích hoạt
          </label>
          <div className="flex gap-2">
            <button type="submit" className="bk-btn-primary px-5 py-2 inline-flex items-center gap-1">
              <Plus className="w-3.5 h-3.5" /> {editing ? "Lưu mã" : "Tạo mã"}
            </button>
            {editing && <button type="button" onClick={resetForm} className="px-4 py-2 rounded-full border font-bold">Hủy</button>}
          </div>
        </form>

        <div className="lg:col-span-2 bg-white rounded-2xl p-5 border border-bk-brown/10 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b text-bk-brown/60 uppercase">
                <th className="py-2">Mã</th>
                <th className="py-2">Mức giảm</th>
                <th className="py-2">Lượt dùng</th>
                <th className="py-2">Trạng thái</th>
                <th className="py-2 text-right">Sửa</th>
              </tr>
            </thead>
            <tbody>
              {promos.map((pr) => (
                <tr key={pr.id} className="border-b border-bk-brown/5">
                  <td className="py-2.5">
                    <span className="font-black text-bk-red block">{pr.code}</span>
                    <span className="text-gray-500">{pr.title}</span>
                  </td>
                  <td className="py-2.5 font-bold">
                    {pr.type === "percent" ? `${pr.value}% (tối đa ${formatVND(pr.maxDiscount)})` : formatVND(pr.value)}
                  </td>
                  <td className="py-2.5">{pr.usedCount}/{pr.usageLimit}</td>
                  <td className="py-2.5">
                    <button
                      onClick={() => updatePromotion(pr.id, { isActive: !pr.isActive })}
                      className={`px-2.5 py-0.5 rounded-full font-bold ${pr.isActive ? "bg-green-100 text-green-700" : "bg-gray-200 text-gray-600"}`}
                    >
                      {pr.isActive ? "Hoạt động" : "Vô hiệu hóa"}
                    </button>
                  </td>
                  <td className="py-2.5 text-right">
                    <button
                      onClick={() => {
                        setEditing(pr);
                        setCode(pr.code);
                        setTitle(pr.title);
                        setType(pr.type);
                        setValue(pr.value);
                        setMinOrderValue(pr.minOrderValue);
                        setMaxDiscount(pr.maxDiscount);
                        setStartDate(pr.startDate.slice(0, 10));
                        setEndDate(pr.endDate.slice(0, 10));
                        setUsageLimit(pr.usageLimit);
                        setIsActive(pr.isActive);
                      }}
                      className="p-1.5 rounded-lg bg-bk-cream"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};