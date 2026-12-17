import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, Lock, LogIn } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import { isValidEmail } from "../../utils/format";
import toast from "react-hot-toast";

export const LoginPage: React.FC = () => {
  const { loginWithEmail, loginWithGoogle } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidEmail(email)) {
      toast.error("Email không đúng định dạng!");
      return;
    }
    if (password.length < 6) {
      toast.error("Mật khẩu phải có ít nhất 6 ký tự!");
      return;
    }

    setSubmitting(true);
    try {
      const profile = await loginWithEmail(email, password);
      toast.success(`Chào mừng ${profile.fullName}!`);
      navigate(profile.role === "admin" ? "/admin" : "/");
    } catch (err: unknown) {
      const msg = (err as Error).message || "Đăng nhập thất bại";
      toast.error(msg.includes("invalid-credential") ? "Sai email hoặc mật khẩu!" : msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogle = async () => {
    setSubmitting(true);
    try {
      const profile = await loginWithGoogle();
      toast.success("Đăng nhập Google thành công!");
      navigate(profile.role === "admin" ? "/admin" : "/");
    } catch (err: unknown) {
      toast.error((err as Error).message || "Không thể đăng nhập bằng Google");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white rounded-3xl p-8 shadow-md border border-bk-brown/10">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-black text-bk-red">ĐĂNG NHẬP</h1>
          <p className="text-sm text-bk-brown/70 mt-1">Đăng nhập để đặt món và theo dõi đơn hàng</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-bold mb-1.5">Email</label>
            <div className="relative">
              <Mail className="w-4 h-4 absolute left-3.5 top-3.5 text-bk-brown/50" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="email@example.com"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-bk-brown/20 focus:border-bk-red outline-none"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold mb-1.5">Mật khẩu</label>
            <div className="relative">
              <Lock className="w-4 h-4 absolute left-3.5 top-3.5 text-bk-brown/50" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-bk-brown/20 focus:border-bk-red outline-none"
                required
              />
            </div>
          </div>

          <div className="flex justify-end">
            <Link to="/quen-mat-khau" className="text-xs font-bold text-bk-red hover:underline">
              Quên mật khẩu?
            </Link>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full bk-btn-primary py-3 flex items-center justify-center gap-2"
          >
            <LogIn className="w-4 h-4" />
            {submitting ? "Đang xử lý..." : "Đăng nhập"}
          </button>
        </form>

        <div className="my-5 flex items-center gap-3 text-xs text-bk-brown/50">
          <div className="h-px bg-bk-brown/15 flex-1" />
          <span>HOẶC</span>
          <div className="h-px bg-bk-brown/15 flex-1" />
        </div>

        <button
          onClick={handleGoogle}
          disabled={submitting}
          className="w-full py-2.5 px-4 rounded-full border-2 border-bk-brown/20 font-bold text-sm hover:border-bk-red flex items-center justify-center gap-2 transition-colors"
        >
          <span className="text-base">G</span> Đăng nhập bằng Google
        </button>

        <p className="text-center text-sm mt-6 text-bk-brown/80">
          Chưa có tài khoản?{" "}
          <Link to="/dang-ky" className="text-bk-red font-bold hover:underline">
            Đăng ký ngay
          </Link>
        </p>
      </div>
    </div>
  );
};