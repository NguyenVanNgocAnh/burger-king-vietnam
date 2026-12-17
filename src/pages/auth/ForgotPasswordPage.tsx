import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { isValidEmail } from "../../utils/format";
import toast from "react-hot-toast";

export const ForgotPasswordPage: React.FC = () => {
  const { resetPassword } = useAuth();
  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidEmail(email)) {
      toast.error("Vui lòng nhập email hợp lệ!");
      return;
    }
    setSending(true);
    try {
      await resetPassword(email);
      toast.success("Đã gửi email khôi phục mật khẩu! Vui lòng kiểm tra hộp thư.");
    } catch (err: unknown) {
      toast.error((err as Error).message || "Không thể gửi yêu cầu đặt lại mật khẩu");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-white rounded-3xl p-8 shadow-md border border-bk-brown/10">
        <h1 className="text-2xl font-black text-bk-red mb-2">QUÊN MẬT KHẨU</h1>
        <p className="text-sm text-bk-brown/70 mb-6">
          Nhập email đã đăng ký, hệ thống sẽ gửi liên kết đặt lại mật khẩu cho bạn.
        </p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Nhập email của bạn..."
            className="w-full px-4 py-2.5 rounded-xl border border-bk-brown/20 focus:border-bk-red outline-none"
            required
          />
          <button type="submit" disabled={sending} className="w-full bk-btn-primary py-3">
            {sending ? "Đang gửi..." : "Gửi liên kết đặt lại mật khẩu"}
          </button>
        </form>
        <div className="mt-5 text-center">
          <Link to="/dang-nhap" className="text-sm font-bold text-bk-brown hover:text-bk-red">
            ← Quay lại đăng nhập
          </Link>
        </div>
      </div>
    </div>
  );
};