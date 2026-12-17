import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { isValidEmail, isValidVNPhone } from "../../utils/format";
import toast from "react-hot-toast";

export const RegisterPage: React.FC = () => {
  const { registerWithEmail } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (fullName.trim().length < 2) {
      toast.error("Vui lòng nhập họ tên hợp lệ!");
      return;
    }
    if (!isValidEmail(email)) {
      toast.error("Email không đúng định dạng!");
      return;
    }
    if (!isValidVNPhone(phone)) {
      toast.error("Số điện thoại Việt Nam không hợp lệ (VD: 0901234567)!");
      return;
    }
    if (password.length < 6) {
      toast.error("Mật khẩu phải từ 6 ký tự trở lên!");
      return;
    }
    if (password !== confirmPassword) {
      toast.error("Mật khẩu nhập lại không khớp!");
      return;
    }

    setSubmitting(true);
    try {
      await registerWithEmail(fullName, email, phone, password);
      toast.success("Đăng ký tài khoản thành công!");
      navigate("/");
    } catch (err: unknown) {
      const msg = (err as Error).message || "Đăng ký thất bại";
      toast.error(msg.includes("email-already-in-use") ? "Email này đã được đăng ký!" : msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[82vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white rounded-3xl p-8 shadow-md border border-bk-brown/10">
        <h1 className="text-2xl font-black text-center text-bk-red mb-1">ĐĂNG KÝ TÀI KHOẢN</h1>
        <p className="text-sm text-center text-bk-brown/70 mb-6">Trở thành thành viên Burger King ngay hôm nay</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-bold mb-1">Họ và tên *</label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Nguyễn Văn An"
              className="w-full px-4 py-2.5 rounded-xl border border-bk-brown/20 focus:border-bk-red outline-none"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-bold mb-1">Email *</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="email@example.com"
              className="w-full px-4 py-2.5 rounded-xl border border-bk-brown/20 focus:border-bk-red outline-none"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-bold mb-1">Số điện thoại *</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="0901234567"
              className="w-full px-4 py-2.5 rounded-xl border border-bk-brown/20 focus:border-bk-red outline-none"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-bold mb-1">Mật khẩu *</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Tối thiểu 6 ký tự"
              className="w-full px-4 py-2.5 rounded-xl border border-bk-brown/20 focus:border-bk-red outline-none"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-bold mb-1">Nhập lại mật khẩu *</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Nhập lại mật khẩu"
              className="w-full px-4 py-2.5 rounded-xl border border-bk-brown/20 focus:border-bk-red outline-none"
              required
            />
          </div>

          <button type="submit" disabled={submitting} className="w-full bk-btn-primary py-3 mt-2">
            {submitting ? "Đang tạo tài khoản..." : "Đăng ký"}
          </button>
        </form>

        <p className="text-center text-sm mt-5 text-bk-brown/80">
          Đã có tài khoản?{" "}
          <Link to="/dang-nhap" className="text-bk-red font-bold hover:underline">
            Đăng nhập
          </Link>
        </p>
      </div>
    </div>
  );
};