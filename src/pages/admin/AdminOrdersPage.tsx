import React, { useEffect, useMemo, useState } from "react";
import { collection, onSnapshot } from "firebase/firestore";
import { Printer, Download, Eye, Search } from "lucide-react";
import { db } from "../../services/firebase";
import { updateOrderStatus } from "../../services/adminService";
import { Order, OrderStatus } from "../../types";
import { exportToCSV, formatDateTime, formatVND, ORDER_STATUS_META } from "../../utils/format";
import toast from "react-hot-toast";

const ALL_STATUSES: OrderStatus[] = [
  "pending",
  "confirmed",
  "preparing",
  "delivering",
  "completed",
  "cancelled"
];

export const AdminOrdersPage: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [keyword, setKeyword] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [dateFilter, setDateFilter] = useState<string>("");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  useEffect(() => {
    const unsub = onSnapshot(collection(db, "orders"), (snap) => {
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Order));
      list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      setOrders(list);
    });
    return () => unsub();
  }, []);

  const filtered = useMemo(() => {
    const kw = keyword.trim().toLowerCase();
    return orders.filter((o) => {
      const matchKw =
        !kw ||
        o.orderCode.toLowerCase().includes(kw) ||
        o.recipientName.toLowerCase().includes(kw) ||
        o.phone.includes(kw);
      const matchStatus = statusFilter === "all" || o.status === statusFilter;
      const matchDate = !dateFilter || o.createdAt.slice(0, 10) === dateFilter;
      return matchKw && matchStatus && matchDate;
    });
  }, [orders, keyword, statusFilter, dateFilter]);

  const handleStatusChange = async (order: Order, nextStatus: OrderStatus) => {
    let reason = "";
    if (nextStatus === "cancelled") {
      const input = window.prompt("Nhập lý do hủy đơn hàng (bắt buộc):");
      if (!input || !input.trim()) {
        toast.error("Bạn phải nhập lý do khi hủy đơn!");
        return;
      }
      reason = input.trim();
    }
    try {
      await updateOrderStatus(order.id, nextStatus, reason);
      toast.success(`Đã chuyển đơn ${order.orderCode} sang "${ORDER_STATUS_META[nextStatus].label}"`);
    } catch {
      toast.error("Lỗi khi cập nhật trạng thái đơn.");
    }
  };

  const handleExportCSV = () => {
    const rows = filtered.map((o) => ({
      "Mã đơn": o.orderCode,
      "Khách hàng": o.recipientName,
      "SĐT": o.phone,
      "Địa chỉ": o.address,
      "Thanh toán": o.paymentMethod,
      "Tổng tiền (VND)": o.totalAmount,
      "Trạng thái": ORDER_STATUS_META[o.status].label,
      "Ngày đặt": formatDateTime(o.createdAt)
    }));
    exportToCSV(`don-hang-burger-king-${new Date().toISOString().slice(0, 10)}.csv`, rows);
    toast.success("Đã xuất danh sách đơn hàng ra CSV!");
  };

  const handlePrintInvoice = (order: Order) => {
    const win = window.open("", "_blank", "width=600,height=700");
    if (!win) return;
    win.document.write(`
      <html><head><title>Hóa đơn ${order.orderCode}</title>
      <style>body{font-family:sans-serif;padding:24px;} table{width:100%;border-collapse:collapse;margin:16px 0;} th,td{border-bottom:1px solid #ddd;padding:8px;text-align:left;}</style>
      </head><body>
      <h2>BURGER KING ĐỒ ÁN - HÓA ĐƠN BÁN HÀNG</h2>
      <p><strong>Mã đơn:</strong> ${order.orderCode} | <strong>Ngày:</strong> ${formatDateTime(order.createdAt)}</p>
      <p><strong>Khách hàng:</strong> ${order.recipientName} (${order.phone})</p>
      <p><strong>Địa chỉ:</strong> ${order.address}</p>
      <table><thead><tr><th>Món ăn</th><th>SL</th><th>Thành tiền</th></tr></thead><tbody>
      ${order.items.map((i) => `<tr><td>${i.name}</td><td>${i.quantity}</td><td>${formatVND(i.unitPrice * i.quantity)}</td></tr>`).join("")}
      </tbody></table>
      <p>Tạm tính: ${formatVND(order.subtotal)} | Phí ship: ${formatVND(order.shippingFee)} | Giảm giá: -${formatVND(order.discountAmount)}</p>
      <h3>TỔNG THANH TOÁN: ${formatVND(order.totalAmount)} (${order.paymentMethod})</h3>
      <script>window.print();</script></body></html>
    `);
    win.document.close();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-black">QUẢN LÝ ĐƠN HÀNG ({filtered.length})</h1>
        <button onClick={handleExportCSV} className="bk-btn-orange px-4 py-2 text-xs inline-flex items-center gap-1.5">
          <Download className="w-4 h-4" /> Xuất CSV
        </button>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-bk-brown/10 grid grid-cols-1 md:grid-cols-4 gap-3">
        <div className="md:col-span-2 relative">
          <Search className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
          <input
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="Tìm theo mã đơn hoặc tên/SĐT khách hàng..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border text-sm"
          />
        </div>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-3 py-2 rounded-xl border text-sm">
          <option value="all">Tất cả trạng thái</option>
          {ALL_STATUSES.map((st) => (
            <option key={st} value={st}>{ORDER_STATUS_META[st].label}</option>
          ))}
        </select>
        <input type="date" value={dateFilter} onChange={(e) => setDateFilter(e.target.value)} className="px-3 py-2 rounded-xl border text-sm" />
      </div>

      <div className="bg-white rounded-2xl border border-bk-brown/10 overflow-x-auto shadow-sm">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b bg-bk-creamLight text-bk-brown/70 uppercase">
              <th className="p-3">Mã đơn</th>
              <th className="p-3">Khách hàng</th>
              <th className="p-3">Tổng tiền</th>
              <th className="p-3">Cập nhật trạng thái</th>
              <th className="p-3 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((o) => (
              <tr key={o.id} className="border-b border-bk-brown/5">
                <td className="p-3">
                  <span className="font-black text-bk-red block">{o.orderCode}</span>
                  <span className="text-[11px] text-gray-500">{formatDateTime(o.createdAt)}</span>
                </td>
                <td className="p-3">
                  <p className="font-bold">{o.recipientName}</p>
                  <p className="text-gray-500">{o.phone} • {o.paymentMethod}</p>
                </td>
                <td className="p-3 font-black text-bk-brown">{formatVND(o.totalAmount)}</td>
                <td className="p-3">
                  <select
                    value={o.status}
                    onChange={(e) => handleStatusChange(o, e.target.value as OrderStatus)}
                    className={`px-2.5 py-1.5 rounded-xl border font-bold text-xs ${ORDER_STATUS_META[o.status].colorClass}`}
                  >
                    {ALL_STATUSES.map((st) => (
                      <option key={st} value={st}>{ORDER_STATUS_META[st].label}</option>
                    ))}
                  </select>
                </td>
                <td className="p-3 text-right space-x-2">
                  <button onClick={() => setSelectedOrder(o)} className="p-2 rounded-lg bg-bk-cream" title="Xem chi tiết">
                    <Eye className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => handlePrintInvoice(o)} className="p-2 rounded-lg bg-blue-50 text-blue-700" title="In hóa đơn">
                    <Printer className="w-3.5 h-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selectedOrder && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-3 text-sm">
            <div className="flex justify-between items-center">
              <h2 className="font-black text-lg text-bk-red">Đơn hàng {selectedOrder.orderCode}</h2>
              <button onClick={() => setSelectedOrder(null)} className="font-bold">✕</button>
            </div>
            <p><strong>Khách hàng:</strong> {selectedOrder.recipientName} – {selectedOrder.phone}</p>
            <p><strong>Địa chỉ:</strong> {selectedOrder.address}</p>
            <p><strong>Ghi chú:</strong> {selectedOrder.note || "Không có"}</p>
            {selectedOrder.cancelReason && <p className="text-red-600"><strong>Lý do hủy:</strong> {selectedOrder.cancelReason}</p>}
            <div className="border-t pt-2 space-y-1">
              {selectedOrder.items.map((it, idx) => (
                <div key={idx} className="flex justify-between">
                  <span>{it.quantity}x {it.name} {it.selectedSide ? `(${it.selectedSide})` : ""}</span>
                  <strong>{formatVND(it.unitPrice * it.quantity)}</strong>
                </div>
              ))}
            </div>
            <div className="border-t pt-2 flex justify-between font-black text-base text-bk-red">
              <span>Tổng thanh toán</span>
              <span>{formatVND(selectedOrder.totalAmount)}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};