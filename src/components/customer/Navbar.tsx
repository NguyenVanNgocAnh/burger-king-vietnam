import React, { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { ShoppingBag, User, LogOut, Menu, X, ShieldCheck, Flame } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import { useCart } from "../../hooks/useCart";
import toast from "react-hot-toast";

export const Navbar: React.FC = () => {
  const { profile, isAdmin, logout } = useAuth();
  const { totalCount } = useCart();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    toast.success("Đã đăng xuất tài khoản");
    navigate("/");
  };

  const navItems = [
    { to: "/", label: "Trang chủ" },
    { to: "/thuc-don", label: "Thực đơn" },
    { to: "/khuyen-mai", label: "Khuyến mãi" },
    { to: "/gioi-thieu", label: "Giới thiệu" },
    { to: "/lien-he", label: "Liên hệ" }
  ];

  return (
    <header className="sticky top-0 z-40 bg-bk-cream/95 backdrop-blur border-b-2 border-bk-brown/10 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 h-20 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-11 h-11 rounded-full bg-bk-orange border-4 border-bk-red flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
            <Flame className="w-6 h-6 text-bk-red fill-bk-red" />
          </div>
          <div className="leading-tight">
            <span className="block text-xl font-black tracking-tight text-bk-red">
              BURGER <span className="text-bk-brown">KING</span>
            </span>
            <span className="block text-[10px] font-bold uppercase tracking-widest text-bk-brown/70">
              Nướng Lửa Đậm Vị
            </span>
          </div>
        </Link>

        <nav className="hidden lg:flex items-center gap-7">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `font-bold text-sm transition-colors hover:text-bk-red ${
                  isActive ? "text-bk-red underline underline-offset-8 decoration-2" : "text-bk-brown"
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          {isAdmin && (
            <Link
              to="/admin"
              className="hidden sm:inline-flex items-center gap-1.5 bg-bk-brown text-bk-cream px-3.5 py-2 rounded-full text-xs font-bold hover:bg-bk-red transition-colors"
            >
              <ShieldCheck className="w-4 h-4" /> Quản trị
            </Link>
          )}

          <Link
            to="/gio-hang"
            className="relative inline-flex items-center gap-2 bg-bk-red hover:bg-bk-redDark text-white px-4 py-2.5 rounded-full font-bold text-sm transition-all shadow-sm"
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="hidden sm:inline">Giỏ hàng</span>
            <span className="bg-bk-orange text-bk-brown text-xs font-black px-2 py-0.5 rounded-full">
              {totalCount}
            </span>
          </Link>

          {profile ? (
            <div className="hidden md:flex items-center gap-2">
              <Link
                to="/tai-khoan"
                className="inline-flex items-center gap-2 bg-white border border-bk-brown/20 px-3.5 py-2 rounded-full text-sm font-bold text-bk-brown hover:border-bk-red"
              >
                <User className="w-4 h-4 text-bk-red" />
                <span className="max-w-[110px] truncate">{profile.fullName}</span>
              </Link>
              <button
                onClick={handleLogout}
                title="Đăng xuất"
                className="p-2.5 rounded-full bg-white border border-bk-brown/20 text-bk-brown hover:text-bk-red hover:border-bk-red transition-colors"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <Link
              to="/dang-nhap"
              className="hidden md:inline-flex items-center gap-1.5 bg-white border-2 border-bk-brown text-bk-brown px-4 py-2 rounded-full font-bold text-sm hover:bg-bk-brown hover:text-white transition-colors"
            >
              <User className="w-4 h-4" /> Đăng nhập
            </Link>
          )}

          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="lg:hidden p-2 rounded-xl bg-white border border-bk-brown/20 text-bk-brown"
            aria-label="Mở menu"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden bg-bk-creamLight border-t border-bk-brown/10 px-4 py-4 space-y-3">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `block py-2 font-bold ${isActive ? "text-bk-red" : "text-bk-brown"}`
              }
            >
              {item.label}
            </NavLink>
          ))}
          <div className="pt-3 border-t border-bk-brown/10 flex flex-wrap gap-2">
            {profile ? (
              <>
                <Link
                  to="/tai-khoan"
                  onClick={() => setMobileOpen(false)}
                  className="px-4 py-2 rounded-full bg-white border border-bk-brown/20 font-bold text-sm"
                >
                  Tài khoản: {profile.fullName}
                </Link>
                {isAdmin && (
                  <Link
                    to="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="px-4 py-2 rounded-full bg-bk-brown text-white font-bold text-sm"
                  >
                    Trang Admin
                  </Link>
                )}
                <button
                  onClick={() => {
                    setMobileOpen(false);
                    handleLogout();
                  }}
                  className="px-4 py-2 rounded-full bg-red-100 text-bk-red font-bold text-sm"
                >
                  Đăng xuất
                </button>
              </>
            ) : (
              <Link
                to="/dang-nhap"
                onClick={() => setMobileOpen(false)}
                className="px-5 py-2 rounded-full bg-bk-brown text-white font-bold text-sm"
              >
                Đăng nhập / Đăng ký
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
};