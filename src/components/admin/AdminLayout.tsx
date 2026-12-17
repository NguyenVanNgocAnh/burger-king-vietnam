import React, { useState } from "react";
import { NavLink, Outlet, Link, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  UtensilsCrossed,
  FolderTree,
  ClipboardList,
  Users,
  TicketPercent,
  BarChart3,
  Store,
  LogOut,
  Menu,
  X,
  Flame
} from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import toast from "react-hot-toast";

export const AdminLayout: React.FC = () => {
  const { profile, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const menuLinks = [
    { to: "/admin", label: "Tổng quan", icon: LayoutDashboard, end: true },
    { to: "/admin/san-pham", label: "Sản phẩm", icon: UtensilsCrossed },
    { to: "/admin/danh-muc", label: "Danh mục", icon: FolderTree },
    { to: "/admin/don-hang", label: "Đơn hàng", icon: ClipboardList },
    { to: "/admin/khach-hang", label: "Khách hàng", icon: Users },
    { to: "/admin/khuyen-mai", label: "Khuyến mãi", icon: TicketPercent },
    { to: "/admin/bao-cao", label: "Báo cáo thống kê", icon: BarChart3 }
  ];

  const handleLogout = async () => {
    await logout();
    toast.success("Đã đăng xuất trang quản trị");
    navigate("/dang-nhap");
  };

  return (
    <div className="min-h-screen flex bg-bk-creamLight text-bk-brown">
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
        />
      )}

      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-64 bg-bk-brown text-bk-cream flex flex-col transition-transform duration-200 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="h-20 px-5 flex items-center justify-between border-b border-white/10">
          <Link to="/admin" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-bk-orange flex items-center justify-center">
              <Flame className="w-5 h-5 text-bk-red fill-bk-red" />
            </div>
            <div>
              <span className="font-black text-base block leading-none text-white">BK ADMIN</span>
              <span className="text-[11px] text-bk-orange font-semibold">Quản trị hệ thống</span>
            </div>
          </Link>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {menuLinks.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-colors ${
                    isActive
                      ? "bg-bk-red text-white shadow-sm"
                      : "text-bk-cream/80 hover:bg-white/10 hover:text-white"
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-2">
          <Link
            to="/"
            className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold bg-white/10 hover:bg-white/20 text-white"
          >
            <Store className="w-4 h-4 text-bk-orange" /> Xem trang bán hàng
          </Link>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-red-300 hover:bg-red-500/20"
          >
            <LogOut className="w-4 h-4" /> Đăng xuất ({profile?.fullName})
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-bk-brown/10 px-4 lg:px-8 flex items-center justify-between sticky top-0 z-30">
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden p-2 rounded-lg border border-bk-brown/20"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="font-bold text-sm text-bk-brown/75 hidden sm:inline">
            Hệ thống quản trị bán thức ăn nhanh Burger King
          </span>
          <span className="text-xs font-bold bg-bk-cream px-3 py-1.5 rounded-full">
            Quản trị viên: {profile?.fullName}
          </span>
        </header>

        <main className="flex-1 p-4 lg:p-8 overflow-x-hidden">
          <Outlet />
        </main>
      </div>
    </div>
  );
};