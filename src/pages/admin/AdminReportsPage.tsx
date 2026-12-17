import React, { useEffect, useMemo, useState } from "react";
import { collection, onSnapshot } from "firebase/firestore";
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from "recharts";
import { Download } from "lucide-react";
import { db } from "../../services/firebase";
import { Category, Order, UserProfile } from "../../types";
import { exportToCSV, formatVND } from "../../utils/format";
import toast from "react-hot-toast";

const COLORS = ["#D62300", "#FF8732", "#502314", "#16a34a", "#2563eb", "#9333ea"];

export const AdminReportsPage: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);

  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [period, setPeriod] = useState<"day" | "week" | "month" | "year">("day");

  useEffect(() => {
    const u1 = onSnapshot(collection(db, "orders"), (s) =>
      setOrders(s.docs.map((d) => ({ id: d.id, ...d.data() } as Order)))
    );
    const u2 = onSnapshot(collection(db, "categories"), (s) =>
      setCategories(s.docs.map((d) => ({ id: d.id, ...d.data() } as Category)))
    );
    const u3 = onSnapshot(collection(db, "users"), (s) =>
      setUsers(s.docs.map((d) => ({ uid: d.id, ...d.data() } as UserProfile)))
    );
    return () => {
      u1();
      u2();
      u3();
    };
  }, []);

  const report = useMemo(() => {
    const filteredOrders = orders.filter((o) => {
      const d = o.createdAt.slice(0, 10);
      if (fromDate && d < fromDate) return false;
      if (toDate && d > toDate) return false;
      return true;
    });

    const completed = filteredOrders.filter((o) => o.status === "completed");
    const cancelled = filteredOrders.filter((o) => o.status === "cancelled");
    const totalRevenue = completed.reduce((s, o) => s + o.totalAmount, 0);

    const completionRate = filteredOrders.length
      ? Math.round((completed.length / filteredOrders.length) * 100)
      : 0;
    const cancelRate = filteredOrders.length
      ? Math.round((cancelled.length / filteredOrders.length) * 100)
      : 0;

    const timeMap = new Map<string, { revenue: number; orders: number }>();
    completed.forEach((o) => {
      const d = new Date(o.createdAt);
      let key = d.toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit" });
      if (period === "week") {
        const weekNum = Math.ceil(d.getDate() / 7);
        key = `T${weekNum}/${d.getMonth() + 1}`;
      } else if (period === "month") {
        key = `${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`;
      } else if (period === "year") {
        key = String(d.getFullYear());
      }
      const prev = timeMap.get(key) || { revenue: 0, orders: 0 };
      timeMap.set(key, { revenue: prev.revenue + o.totalAmount, orders: prev.orders + 1 });
    });
    const timelineData = Array.from(timeMap.entries()).map(([label, v]) => ({ label, ...v }));

    const catMap = new Map<string, number>();
    const prodMap = new Map<string, { name: string; qty: number; rev: number }>();

    completed.forEach((o) => {
      o.items.forEach((it) => {
        const catName = categories.find((c) => c.id === it.categoryId)?.name || "Khác";
        const itemRev = it.unitPrice * it.quantity;
        catMap.set(catName, (catMap.get(catName) || 0) + itemRev);

        const prevP = prodMap.get(it.productId) || { name: it.name, qty: 0, rev: 0 };
        prodMap.set(it.productId, { name: it.name, qty: prevP.qty + it.quantity, rev: prevP.rev + itemRev });
      });
    });

    const categoryData = Array.from(catMap.entries()).map(([name, value]) => ({ name, value }));
    const topProducts = Array.from(prodMap.values()).sort((a, b) => b.qty - a.qty).slice(0, 6);

    return {
      totalOrders: filteredOrders.length,
      completedCount: completed.length,
      cancelledCount: cancelled.length,
      totalRevenue,
      completionRate,
      cancelRate,
      customerCount: users.filter((u) => u.role === "customer").length,
      timelineData,
      categoryData,
      topProducts
    };
  }, [orders, categories, users, fromDate, toDate, period]);

  const handleExportReport = () => {
    const rows = report.timelineData.map((r) => ({
      "Thời gian": r.label,
      "Số đơn hoàn thành": r.orders,
      "Doanh thu (VND)": r.revenue
    }));
    exportToCSV(`bao-cao-doanh-thu-${period}.csv`, rows);
    toast.success("Đã xuất báo cáo doanh thu ra CSV!");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-black">BÁO CÁO &amp; THỐNG KÊ DOANH THU</h1>
        <button onClick={handleExportReport} className="bk-btn-orange px-4 py-2 text-xs inline-flex items-center gap-1.5">
          <Download className="w-4 h-4" /> Xuất báo cáo CSV
        </button>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-bk-brown/10 flex flex-wrap items-center gap-3 text-xs">
        <span className="font-bold">Từ ngày:</span>
        <input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} className="px-3 py-1.5 rounded-xl border" />
        <span className="font-bold">Đến ngày:</span>
        <input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} className="px-3 py-1.5 rounded-xl border" />
        <select value={period} onChange={(e) => setPeriod(e.target.value as typeof period)} className="px-3 py-1.5 rounded-xl border font-bold">
          <option value="day">Theo Ngày</option>
          <option value="week">Theo Tuần</option>
          <option value="month">Theo Tháng</option>
          <option value="year">Theo Năm</option>
        </select>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border">
          <span className="text-xs font-bold text-gray-500">DOANH THU ĐƠN HOÀN THÀNH</span>
          <p className="text-2xl font-black text-bk-red mt-1">{formatVND(report.totalRevenue)}</p>
        </div>
        <div className="bg-white p-4 rounded-2xl border">
          <span className="text-xs font-bold text-gray-500">TỔNG SỐ ĐƠN HÀNG</span>
          <p className="text-2xl font-black mt-1">{report.totalOrders}</p>
        </div>
        <div className="bg-white p-4 rounded-2xl border">
          <span className="text-xs font-bold text-gray-500">TỶ LỆ HOÀN THÀNH / HỦY</span>
          <p className="text-xl font-black mt-1">
            <span className="text-green-600">{report.completionRate}%</span> /{" "}
            <span className="text-red-600">{report.cancelRate}%</span>
          </p>
        </div>
        <div className="bg-white p-4 rounded-2xl border">
          <span className="text-xs font-bold text-gray-500">KHÁCH HÀNG HỆ THỐNG</span>
          <p className="text-2xl font-black mt-1">{report.customerCount}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-5 rounded-2xl border">
          <h2 className="font-black text-sm mb-4">Biểu đồ cột: Doanh thu theo thời gian</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={report.timelineData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={(val) => formatVND(Number(val ?? 0))} />
                <Bar dataKey="revenue" name="Doanh thu" fill="#D62300" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border">
          <h2 className="font-black text-sm mb-4">Biểu đồ đường: Xu hướng số đơn hoàn thành</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={report.timelineData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Line type="monotone" dataKey="orders" name="Số đơn" stroke="#FF8732" strokeWidth={3} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-5 rounded-2xl border">
          <h2 className="font-black text-sm mb-4">Biểu đồ tròn: Doanh thu theo danh mục</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={report.categoryData} dataKey="value" nameKey="name" cx="50%" cy="45%" outerRadius={80}>
                  {report.categoryData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip formatter={(val) => formatVND(Number(val ?? 0))} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border">
          <h2 className="font-black text-sm mb-4">Top sản phẩm bán chạy (Từ đơn hoàn thành)</h2>
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b text-gray-500 uppercase">
                <th className="py-2">Sản phẩm</th>
                <th className="py-2">Số lượng</th>
                <th className="py-2 text-right">Doanh thu</th>
              </tr>
            </thead>
            <tbody>
              {report.topProducts.map((tp, idx) => (
                <tr key={idx} className="border-b border-bk-brown/5">
                  <td className="py-2.5 font-bold">{tp.name}</td>
                  <td className="py-2.5">{tp.qty} phần</td>
                  <td className="py-2.5 text-right font-black text-bk-red">{formatVND(tp.rev)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};