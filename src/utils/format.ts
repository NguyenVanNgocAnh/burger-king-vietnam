import { OrderStatus } from "../types";

export function formatVND(amount: number): string {
  return `${Math.round(amount).toLocaleString("vi-VN")} ₫`;
}

export function formatDateTime(isoString: string): string {
  if (!isoString) return "";
  return new Date(isoString).toLocaleString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function isValidVNPhone(phone: string): boolean {
  return /^(0|\+84)(3|5|7|8|9)[0-9]{8}$/.test(phone.trim());
}

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; colorClass: string }
> = {
  pending: { label: "Chờ xác nhận", colorClass: "bg-amber-100 text-amber-800 border-amber-300" },
  confirmed: { label: "Đã xác nhận", colorClass: "bg-blue-100 text-blue-800 border-blue-300" },
  preparing: { label: "Đang chuẩn bị món ăn", colorClass: "bg-orange-100 text-orange-800 border-orange-300" },
  delivering: { label: "Đang giao / Chờ nhận", colorClass: "bg-purple-100 text-purple-800 border-purple-300" },
  completed: { label: "Hoàn thành", colorClass: "bg-green-100 text-green-800 border-green-300" },
  cancelled: { label: "Đã hủy", colorClass: "bg-red-100 text-red-800 border-red-300" }
};

export function exportToCSV(filename: string, rows: Record<string, string | number>[]) {
  if (!rows.length) return;
  const headers = Object.keys(rows[0]);
  const csvContent = [
    headers.join(","),
    ...rows.map((row) =>
      headers
        .map((field) => {
          const val = String(row[field] ?? "").replace(/"/g, '""');
          return `"${val}"`;
        })
        .join(",")
    )
  ].join("\n");

  const blob = new Blob(["\uFEFF" + csvContent], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
  URL.revokeObjectURL(link.href);
}