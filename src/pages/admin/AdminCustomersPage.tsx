import React, { useEffect, useMemo, useState } from "react";
import { collection, onSnapshot } from "firebase/firestore";
import { Lock, Unlock, Search, Eye } from "lucide-react";
import { db } from "../../services/firebase";
import { toggleCustomerLock } from "../../services/adminService";
import { Order, UserProfile } from "../../types";
import { formatDateTime, formatVND, ORDER_STATUS_META } from "../../utils/format";
import toast from "react-hot-toast";

export const AdminCustomersPage: React.FC = () => {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [keyword, setKeyword] = useState("");
  const [viewingUser, setViewingUser] = useState<UserProfile | null>(null);

  useEffect(() => {
    const u1 = onSnapshot(collection(db, "users"), (s) =>
      setUsers(s.docs.map((d) => ({ uid: d.id, ...d.data() } as UserProfile)))
    );
    const u2 = onSnapshot(collection(db, "orders"), (s) =>
      setOrders(s.docs.map((d) => ({ id: d.id, ...d.data() } as Order)))
    );
    return () => {
      u1();
      u2();
    };
  }, []);

  const customers = useMemo(() => {
    const kw = keyword.trim().toLowerCase();
    return users
      .filter((u) => u.role === "customer")
      .filter((u) => !kw || u.fullName.toLowerCase().includes(kw) || u.email.toLowerCase().includes(kw) || u.phone.includes(kw));
  }, [users, keyword]);

  const handleToggleLock = async (u: UserProfile) => {
    const action = u.isLocked ? "mở khóa" : "khóa";
    if (!window.confirm(`Xác nhận ${action} tài khoản "${u.fullName}"?`)) return;
    await toggleCustomerLock(u.uid, !u.isLocked);
    toast.success(`Đã ${action} tài khoản thành công`);
  };

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-black">QUẢN LÝ KHÁCH HÀNG ({customers.length})</h1>

      <div className="bg-white p-4 rounded-2xl border border-bk-brown/10">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
          <input
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="Tìm theo tên, email, SĐT..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border text-sm"
          />
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-bk-brown/10 overflow-x-auto shadow-sm">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b bg-bk-creamLight text-bk-brown/70 uppercase">
              <th className="p-3">Khách hàng</th>
              <th className="p-3">Liên hệ</th>
              <th className="p-3">Số đơn hàng</th>
              <th className="p-3">Tổng chi tiêu (Hoàn thành)</th>
              <th className="p-3">Trạng thái</th>
              <th className="p-3 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {customers.map((c) => {
              const userOrders = orders.filter((o) => o.userId === c.uid);
              const totalSpent = userOrders
                .filter((o) => o.status === "completed")
                .reduce((s, o) => s + o.totalAmount, 0);
              return (
                <tr key={c.uid} className="border-b border-bk-brown/5">
                  <td className="p-3 font-bold text-sm">{c.fullName}</td>
                  <td className="p-3">
                    <p>{c.email}</p>
                    <p className="text-gray-500">{c.phone || "Chưa cập nhật"}</p>
                  </td>
                  <td className="p-3 font-bold">{userOrders.length} đơn</td>
                  <td className="p-3 font-black text-bk-red">{formatVND(totalSpent)}</td>
                  <td className="p-3">
                    <span className={`px-2.5 py-0.5 rounded-full font-bold ${c.isLocked ? "bg-red-100 text-red-700" : "bg-green-100 text-green-700"}`}>
                      {c.isLocked ? "Đã khóa" : "Hoạt động"}
                    </span>
                  </td>
                  <td className="p-3 text-right space-x-2">
                    <button onClick={() => setViewingUser(c)} className="p-2 rounded-lg bg-bk-cream" title="Lịch sử mua">
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleToggleLock(c)}
                      className={`p-2 rounded-lg ${c.isLocked ? "bg-green-50 text-green-700" : "bg-red-50 text-bk-red"}`}
                      title={c.isLocked ? "Mở khóa" : "Khóa tài khoản"}
                    >
                      {c.isLocked ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {viewingUser && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 max-h-[85vh] overflow-y-auto space-y-3 text-xs">
            <div className="flex justify-between items-center">
              <h2 className="font-black text-base">Lịch sử mua hàng: {viewingUser.fullName}</h2>
              <button onClick={() => setViewingUser(null)} className="font-bold">✕</button>
            </div>
            {orders.filter((o) => o.userId === viewingUser.uid).length === 0 ? (
              <p className="text-gray-500 py-6 text-center">Khách hàng chưa có đơn hàng nào.</p>
            ) : (
              orders
                .filter((o) => o.userId === viewingUser.uid)
                .map((o) => (
                  <div key={o.id} className="p-3 rounded-xl bg-bk-creamLight flex justify-between items-center">
                    <div>
                      <p className="font-bold text-bk-red">{o.orderCode}</p>
                      <p className="text-gray-500">{formatDateTime(o.createdAt)}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-black">{formatVND(o.totalAmount)}</p>
                      <span className="text-[11px] font-bold">{ORDER_STATUS_META[o.status].label}</span>
                    </div>
                  </div>
                ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};