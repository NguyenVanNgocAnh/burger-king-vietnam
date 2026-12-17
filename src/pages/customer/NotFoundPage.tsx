import React from "react";
import { Link } from "react-router-dom";

export const NotFoundPage: React.FC = () => (
  <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 text-center">
    <h1 className="text-7xl font-black text-bk-red">404</h1>
    <p className="text-xl font-bold mt-2">Trang bạn tìm kiếm không tồn tại</p>
    <p className="text-sm text-bk-brown/70 mt-1 mb-6">Có thể đường dẫn đã bị thay đổi hoặc nhập sai.</p>
    <Link to="/" className="bk-btn-primary px-6 py-3">
      Quay về Trang chủ
    </Link>
  </div>
);