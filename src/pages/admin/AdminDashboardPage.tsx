import React, { useEffect, useMemo, useState } from "react";
import { collection, onSnapshot } from "firebase/firestore";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from "recharts";
import { DollarSign, ShoppingBag, Users, Package, Flame, AlertCircle } from "lucide-react";
import { db } from "../../services/firebase";
import { Order, Product, UserProfile } from "../../types";
import { formatDateTime, formatVND, ORDER_STATUS_META } from "../../utils/format";

const PIE_COLORS = ["#f59e0b", "#3b82f6", "#f97316", "#a855f7", "#22c55e", "#ef4444"];

export const AdminDashboardPage: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [chartMode, setChartMode] = useState<"day" | "month" | "year">("day");

  useEffect(() => {
    const unsubOrders = onSnapshot(collection(db, "orders"), (snap) => {
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Order));
      list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      setOrders(list);
      setLoading(false);
    });
    const unsubProds = onSnapshot(collection(db, "products"), (snap) => {
      setProducts(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Product)));
    });
    const unsubUsers = onSnapshot(collection(db, "users"), (snap) => {
      setUsers(snap.docs.map((d) => ({ uid: d.id, ...d.data() } as UserProfile)));
    });

    return () => {
      unsubOrders();
      unsubProds();
      unsubUsers();
    };
  }, []);

  const stats = useMemo(() => {
    const completedOrders = orders.filter((o) => o.status === "completed");
    const todayStr = new Date().toISOString().slice(0, 10);

    const totalRevenue = completedOrders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
    const todayRevenue = completedOrders
      .filter((o) => o.createdAt.slice(0, 10) === todayStr)
      .reduce((sum, o) => sum + (o.totalAmount || 0), 0);

    const processingOrders = orders.filter((o) =>
      ["pending", "confirmed", "preparing", "delivering"].includes(o.status)
    ).length;
    const cancelledOrders = orders.filter((o) => o.status === "cancelled").length;
    const totalCustomers = users.filter((u) => u.role === "customer").length;

    const outOfStockProducts = products.filter((p) => !p.inStock);
    const bestSellingProduct = [...products].sort((a, b) => (b.soldCount || 0) - (a.soldCount || 0))[0];

    const revMap = new Map<string, number>();
    completedOrders.forEach((o) => {
      const d = new Date(o.createdAt);
      const key =
        chartMode === "day"
          ? d.toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit" })
          : chartMode === "month"
          ? `${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`
          : String(d.getFullYear());
      revMap.set(key, (revMap.get(key) || 0) + o.totalAmount);
    });
    const revenueChartData = Array.from(revMap.entries())
      .map(([label, revenue]) => ({ label, revenue }))
      .slice(-10);

    const statusOrder = ["pending", "confirmed", "preparing", "delivering", "completed", "cancelled"] as const;
    const statusChartData = statusOrder
      .map((st) => ({
        name: ORDER_STATUS_META[st].label,
        value: orders.filter((o) => o.status === st).length
      }))
      .filter((s) => s.value > 0);

    return {
      totalRevenue,
      todayRevenue,
      totalOrders: orders.length,
      processingOrders,
      completedCount: completedOrders.length,
      cancelledOrders,
      totalCustomers,
      totalProducts: products.length,
      outOfStockProducts,
      bestSellingProduct,
      revenueChartData,
      statusChartData
    };
  }, [orders, products, users, chartMode]);

  if (loading) {
    return <div className="py-16 text-center font-bold">Đang tổng hợp số liệu từ Firebase...</div>;
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-black">TỔNG QUAN HỆ THỐNG</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-bk-brown/10 shadow-sm">
          <div className="flex justify-between items-center text-xs font-bold text-bk-brown/60">
            <span>TỔNG DOANH THU (HOÀN THÀNH)</span>
            <DollarSign className="w-4 h-4 text-green-600" />
          </div>
          <p className="text-2xl font-black text-bk-red mt-2">{formatVND(stats.totalRevenue)}</p>
          <p className="text-xs text-bk-brown/70 mt-1">Hôm nay: <strong>{formatVND(stats.todayRevenue)}</strong></p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-bk-brown/10 shadow-sm">
          <div className="flex justify-between items-center text-xs font-bold text-bk-brown/60">
            <span>ĐƠN HÀNG</span>
            <ShoppingBag className="w-4 h-4 text-bk-orange" />
          </div>
          <p className="text-2xl font-black mt-2">{stats.totalOrders} đơn</p>
          <p className="text-xs text-bk-brown/70 mt-1">
            Đang xử lý: <strong className="text-amber-600">{stats.processingOrders}</strong> • Hoàn thành:{" "}
            <strong className="text-green-600">{stats.completedCount}</strong> • Hủy:{" "}
            <strong className="text-red-600">{stats.cancelledOrders}</strong>
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-bk-brown/10 shadow-sm">
          <div className="flex justify-between items-center text-xs font-bold text-bk-brown/60">
            <span>KHÁCH HÀNG &amp; SẢN PHẨM</span>
            <Users className="w-4 h-4 text-blue-600" />
          </div>
          <p className="text-2xl font-black mt-2">{stats.totalCustomers} khách hàng</p>
          <p className="text-xs text-bk-brown/70 mt-1">
            Tổng sản phẩm: <strong>{stats.totalProducts}</strong> • Hết hàng:{" "}
            <strong className="text-red-600">{stats.outOfStockProducts.length}</strong>
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-bk-brown/10 shadow-sm">
          <div className="flex justify-between items-center text-xs font-bold text-bk-brown/60">
            <span>SẢN PHẨM BÁN CHẠY NHẤT</span>
            <Flame className="w-4 h-4 text-bk-red" />
          </div>
          <p className="text-base font-black text-bk-brown mt-2 line-clamp-1">
            {stats.bestSellingProduct?.name || "Chưa có dữ liệu"}
          </p>
          <p className="text-xs text-bk-brown/70 mt-1">
            Đã bán: <strong>{stats.bestSellingProduct?.soldCount || 0}</strong> phần
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-bk-brown/10 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <h2 className="font-black text-base">Biểu đồ doanh thu</h2>
            <div className="flex gap-1.5">
              {(
                [
                  { id: "day", label: "Ngày" },
                  { id: "month", label: "Tháng" },
                  { id: "year", label: "Năm" }
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  onClick={() => setChartMode(m.id)}
                  className={`px-3 py-1 rounded-full text-xs font-bold ${
                    chartMode === m.id ? "bg-bk-red text-white" : "bg-bk-cream text-bk-brown"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.revenueChartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={(val) => formatVND(Number(val ?? 0))} />
                <Bar dataKey="revenue" name="Doanh thu" fill="#D62300" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-bk-brown/10 shadow-sm">
          <h2 className="font-black text-base mb-4">Tỷ lệ trạng thái đơn hàng</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={stats.statusChartData} dataKey="value" nameKey="name" cx="50%" cy="45%" outerRadius={78} label>
                  {stats.statusChartData.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-bk-brown/10 shadow-sm">
          <h2 className="font-black text-base mb-3 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-bk-red" /> Sản phẩm hết hàng ({stats.outOfStockProducts.length})
          </h2>
          {stats.outOfStockProducts.length === 0 ? (
            <p className="text-xs text-bk-brown/60">Tất cả sản phẩm đều đang còn hàng.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {stats.outOfStockProducts.map((p) => (
                <li key={p.id} className="flex items-center justify-between p-2.5 rounded-xl bg-red-50">
                  <span className="font-bold text-xs">{p.name}</span>
                  <span className="text-[11px] font-bold text-bk-red">{p.code}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-bk-brown/10 shadow-sm overflow-x-auto">
          <h2 className="font-black text-base mb-3 flex items-center gap-2">
            <Package className="w-4 h-4 text-bk-orange" /> Đơn hàng mới nhất
          </h2>
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-bk-brown/10 text-bk-brown/60 uppercase">
                <th className="py-2">Mã đơn</th>
                <th className="py-2">Khách hàng</th>
                <th className="py-2">Thời gian</th>
                <th className="py-2">Tổng tiền</th>
                <th className="py-2">Trạng thái</th>
              </tr>
            </thead>
            <tbody>
              {orders.slice(0, 6).map((o) => (
                <tr key={o.id} className="border-b border-bk-brown/5">
                  <td className="py-2.5 font-black text-bk-red">{o.orderCode}</td>
                  <td className="py-2.5 font-semibold">{o.recipientName}</td>
                  <td className="py-2.5 text-bk-brown/70">{formatDateTime(o.createdAt)}</td>
                  <td className="py-2.5 font-bold">{formatVND(o.totalAmount)}</td>
                  <td className="py-2.5">
                    <span className={`px-2 py-0.5 rounded-full border text-[11px] font-bold ${ORDER_STATUS_META[o.status].colorClass}`}>
                      {ORDER_STATUS_META[o.status].label}
                    </span>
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