import React from "react";
import { Link } from "react-router-dom";
import { MapPin, Phone, Clock, Mail, ShieldAlert } from "lucide-react";

export const Footer: React.FC = () => {
  return (
    <footer className="bg-bk-brown text-bk-cream mt-16">
      <div className="max-w-7xl mx-auto px-4 py-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        <div>
          <h3 className="text-2xl font-black text-bk-orange mb-3">BURGER KING</h3>
          <p className="text-sm text-bk-cream/80 leading-relaxed">
            Thưởng thức hương vị bò nướng lửa trực tiếp chuẩn vị cùng khoai tây chiên giòn rụm và các combo tiết kiệm mỗi ngày.
          </p>
        </div>

        <div>
          <h4 className="font-bold text-white mb-3 uppercase text-sm tracking-wider">Liên kết nhanh</h4>
          <ul className="space-y-2 text-sm text-bk-cream/80">
            <li><Link to="/thuc-don" className="hover:text-bk-orange">Thực đơn hôm nay</Link></li>
            <li><Link to="/khuyen-mai" className="hover:text-bk-orange">Chương trình khuyến mãi</Link></li>
            <li><Link to="/gioi-thieu" className="hover:text-bk-orange">Giới thiệu cửa hàng</Link></li>
            <li><Link to="/lien-he" className="hover:text-bk-orange">Liên hệ & Hỗ trợ</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-bold text-white mb-3 uppercase text-sm tracking-wider">Thông tin cửa hàng</h4>
          <ul className="space-y-2.5 text-sm text-bk-cream/80">
            <li className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-bk-orange shrink-0 mt-0.5" />
              <span>123 Nguyễn Huệ, Quận 1, TP. Hồ Chí Minh</span>
            </li>
            <li className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-bk-orange shrink-0" />
              <span>Hotline: 1900 6960</span>
            </li>
            <li className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-bk-orange shrink-0" />
              <span>hotro@bk-demo.vn</span>
            </li>
            <li className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-bk-orange shrink-0" />
              <span>Giờ hoạt động: 09:00 – 22:30 hàng ngày</span>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="font-bold text-white mb-3 uppercase text-sm tracking-wider">Chính sách cửa hàng</h4>
          <ul className="space-y-2 text-sm text-bk-cream/80">
            <li>• Giao hàng nóng hổi trong 30 phút nội thành.</li>
            <li>• Miễn phí giao hàng cho đơn từ 200.000 ₫.</li>
            <li>• Khách hàng có thể hủy đơn khi chưa xác nhận.</li>
            <li>• Hỗ trợ đổi món nếu giao sai hoặc thiếu sản phẩm.</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10 bg-black/20">
        <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-bk-cream/70">
          <p>© 2026 Website Bán Thức Ăn Nhanh Burger King (Đồ án sinh viên).</p>
          <p className="flex items-center gap-1.5 text-bk-orange font-medium">
            <ShieldAlert className="w-4 h-4" />
            Giá bán và thanh toán trực tuyến chỉ mang tính minh họa cho đồ án, không giao dịch tiền thật.
          </p>
        </div>
      </div>
    </footer>
  );
};