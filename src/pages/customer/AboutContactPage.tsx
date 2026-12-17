import React, { useState } from "react";
import { MapPin, Phone, Clock, Mail, Send } from "lucide-react";
import toast from "react-hot-toast";

export const AboutPage: React.FC = () => (
  <div className="max-w-5xl mx-auto px-4 py-10 space-y-6">
    <div className="bg-white rounded-3xl p-8 border border-bk-brown/10">
      <h1 className="text-3xl font-black text-bk-red mb-4">VỀ BURGER KING VIỆT NAM (ĐỒ ÁN)</h1>
      <p className="text-sm leading-relaxed text-bk-brown/85 mb-4">
        Hệ thống website đặt món ăn nhanh Burger King được xây dựng với tiêu chí mang lại trải nghiệm đặt hàng trực tuyến mượt mà, minh bạch và nhanh chóng trên mọi thiết bị.
      </p>
      <p className="text-sm leading-relaxed text-bk-brown/85">
        Điểm đặc trưng của chúng tôi là những chiếc burger bò nướng lửa trực tiếp giữ trọn độ mọng ngọt, kết hợp cùng rau tươi, phô mai Cheddar và khoai tây chiên vàng giòn.
      </p>
    </div>
  </div>
);

export const ContactPage: React.FC = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !msg.trim()) return;
    toast.success("Cảm ơn bạn đã liên hệ! Bộ phận CSKH đã ghi nhận phản hồi.");
    setName("");
    setEmail("");
    setMsg("");
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-10 grid grid-cols-1 md:grid-cols-2 gap-8">
      <div className="bg-white rounded-3xl p-8 border border-bk-brown/10 space-y-4">
        <h1 className="text-3xl font-black text-bk-red">LIÊN HỆ CỬA HÀNG</h1>
        <p className="text-sm text-bk-brown/75">Chúng tôi luôn sẵn sàng lắng nghe góp ý từ bạn.</p>
        <div className="space-y-3 pt-2 text-sm">
          <p className="flex items-center gap-2.5"><MapPin className="w-4 h-4 text-bk-red" /> 123 Nguyễn Huệ, Quận 1, TP.HCM</p>
          <p className="flex items-center gap-2.5"><Phone className="w-4 h-4 text-bk-red" /> Hotline: 1900 6960</p>
          <p className="flex items-center gap-2.5"><Mail className="w-4 h-4 text-bk-red" /> hotro@bk-demo.vn</p>
          <p className="flex items-center gap-2.5"><Clock className="w-4 h-4 text-bk-red" /> 09:00 – 22:30 (Tất cả các ngày)</p>
        </div>
      </div>

      <form onSubmit={handleSend} className="bg-white rounded-3xl p-8 border border-bk-brown/10 space-y-4">
        <h2 className="text-xl font-black">Gửi phản hồi nhanh</h2>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Họ tên của bạn"
          required
          className="w-full px-4 py-2.5 rounded-xl border border-bk-brown/20 text-sm outline-none focus:border-bk-red"
        />
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email liên hệ"
          required
          className="w-full px-4 py-2.5 rounded-xl border border-bk-brown/20 text-sm outline-none focus:border-bk-red"
        />
        <textarea
          rows={4}
          value={msg}
          onChange={(e) => setMsg(e.target.value)}
          placeholder="Nội dung góp ý hoặc câu hỏi..."
          required
          className="w-full px-4 py-2.5 rounded-xl border border-bk-brown/20 text-sm outline-none focus:border-bk-red"
        />
        <button type="submit" className="bk-btn-primary px-6 py-3 text-sm inline-flex items-center gap-2">
          <Send className="w-4 h-4" /> Gửi tin nhắn
        </button>
      </form>
    </div>
  );
};