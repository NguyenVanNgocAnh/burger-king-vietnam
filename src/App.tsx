import React, { useEffect } from "react";
import { BrowserRouter, Routes, Route, Outlet } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "./hooks/useAuth";
import { CartProvider } from "./hooks/useCart";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { Navbar } from "./components/customer/Navbar";
import { Footer } from "./components/customer/Footer";
import { seedDatabaseIfNeeded } from "./utils/seedData";

import { HomePage } from "./pages/customer/HomePage";
import { MenuPage } from "./pages/customer/MenuPage";
import { ProductDetailPage } from "./pages/customer/ProductDetailPage";
import { CartPage } from "./pages/customer/CartPage";
import { CheckoutPage } from "./pages/customer/CheckoutPage";
import { ProfilePage } from "./pages/customer/ProfilePage";
import { PromotionsPage } from "./pages/customer/PromotionsPage";
import { AboutPage, ContactPage } from "./pages/customer/AboutContactPage";
import { NotFoundPage } from "./pages/customer/NotFoundPage";
import { LoginPage } from "./pages/auth/LoginPage";
import { RegisterPage } from "./pages/auth/RegisterPage";
import { ForgotPasswordPage } from "./pages/auth/ForgotPasswordPage";

import { AdminLayout } from "./components/admin/AdminLayout";
import { AdminDashboardPage } from "./pages/admin/AdminDashboardPage";
import { AdminProductsPage } from "./pages/admin/AdminProductsPage";
import { AdminCategoriesPage } from "./pages/admin/AdminCategoriesPage";
import { AdminOrdersPage } from "./pages/admin/AdminOrdersPage";
import { AdminCustomersPage } from "./pages/admin/AdminCustomersPage";
import { AdminPromotionsPage } from "./pages/admin/AdminPromotionsPage";
import { AdminReportsPage } from "./pages/admin/AdminReportsPage";

const CustomerLayout: React.FC = () => (
  <div className="min-h-screen flex flex-col bg-bk-cream text-bk-brown">
    <Navbar />
    <main className="flex-1">
      <Outlet />
    </main>
    <Footer />
  </div>
);

export default function App() {
  useEffect(() => {
    seedDatabaseIfNeeded().catch((err) => {
      console.error("Lỗi khởi tạo dữ liệu mẫu:", err);
    });
  }, []);

  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <Toaster position="top-center" />
          <Routes>
            <Route element={<CustomerLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/thuc-don" element={<MenuPage />} />
              <Route path="/san-pham/:id" element={<ProductDetailPage />} />
              <Route path="/khuyen-mai" element={<PromotionsPage />} />
              <Route path="/gioi-thieu" element={<AboutPage />} />
              <Route path="/lien-he" element={<ContactPage />} />
              <Route path="/gio-hang" element={<CartPage />} />
              <Route path="/dang-nhap" element={<LoginPage />} />
              <Route path="/dang-ky" element={<RegisterPage />} />
              <Route path="/quen-mat-khau" element={<ForgotPasswordPage />} />
              <Route
                path="/thanh-toan"
                element={
                  <ProtectedRoute>
                    <CheckoutPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/tai-khoan"
                element={
                  <ProtectedRoute>
                    <ProfilePage />
                  </ProtectedRoute>
                }
              />
            </Route>

            <Route
              path="/admin"
              element={
                <ProtectedRoute requireAdmin>
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<AdminDashboardPage />} />
              <Route path="san-pham" element={<AdminProductsPage />} />
              <Route path="danh-muc" element={<AdminCategoriesPage />} />
              <Route path="don-hang" element={<AdminOrdersPage />} />
              <Route path="khach-hang" element={<AdminCustomersPage />} />
              <Route path="khuyen-mai" element={<AdminPromotionsPage />} />
              <Route path="bao-cao" element={<AdminReportsPage />} />
            </Route>

            <Route element={<CustomerLayout />}>
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}