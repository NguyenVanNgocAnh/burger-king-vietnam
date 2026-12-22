# Burger King Vietnam - Website Thức Ăn Nhanh

Ứng dụng web bán hàng Burger King phục vụ đồ án, xây dựng bằng React, TypeScript, Vite và Firebase. Dự án có hai phân hệ: trang khách hàng để mua món và trang quản trị để quản lý sản phẩm, danh mục, đơn hàng, khách hàng, khuyến mãi và báo cáo.

> Đây là sản phẩm mô phỏng phục vụ học tập và đồ án. Thanh toán chỉ mô phỏng trạng thái, không thực hiện giao dịch tiền thật.

## Công nghệ sử dụng

- React 18 và React Router DOM
- TypeScript
- Vite
- Tailwind CSS
- Firebase Authentication
- Firebase Cloud Firestore
- Recharts
- Lucide React
- React Hot Toast

## Chức năng chính

### Khách hàng

- Xem trang chủ, món bán chạy, combo nổi bật và sản phẩm mới.
- Tìm kiếm, lọc theo danh mục/khoảng giá và sắp xếp thực đơn.
- Xem chi tiết sản phẩm, lựa chọn tùy chọn món ăn kèm và ghi chú.
- Thêm món vào giỏ hàng; lưu giỏ hàng tạm trên trình duyệt.
- Đồng bộ giỏ hàng trên Firestore khi đã đăng nhập.
- Đăng ký, đăng nhập bằng email/mật khẩu, đăng nhập Google và quên mật khẩu.
- Thanh toán giao hàng hoặc nhận tại cửa hàng.
- Áp dụng mã khuyến mãi và xem tổng tiền sau giảm giá/phí giao hàng.
- Xem lịch sử đơn hàng, cập nhật thông tin tài khoản và hủy đơn.
- Thêm, sửa, xóa và đặt địa chỉ giao hàng mặc định.

### Quản trị

- Dashboard tổng quan doanh thu, đơn hàng và khách hàng.
- Quản lý sản phẩm, danh mục, tồn kho và trạng thái bán.
- Cập nhật trạng thái xử lý đơn hàng.
- Khóa/mở khóa tài khoản khách hàng.
- Tạo, sửa và vô hiệu hóa khuyến mãi.
- Xem thống kê doanh thu và báo cáo bằng biểu đồ.

## Cấu trúc thư mục

```text
src/
  components/
    admin/          Giao diện layout và thành phần quản trị
    customer/       Navbar, footer, thẻ sản phẩm
  hooks/            AuthContext và CartContext
  pages/
    admin/          Các trang quản trị
    auth/           Đăng nhập, đăng ký, quên mật khẩu
    customer/       Trang mua hàng của khách
  services/         Firebase, đơn hàng và tác vụ quản trị
  utils/            Khởi tạo dữ liệu mẫu và định dạng dữ liệu
  types/            Các interface dữ liệu TypeScript
```

## Yêu cầu môi trường

- Node.js 18 trở lên
- npm
- Một Firebase project
- Một tài khoản Google để đăng nhập bằng Google nếu bật tính năng này

## Cài đặt và chạy dự án

```powershell
cd "burger-king-vietnam"
npm install
```

Tạo file `.env.local` trong thư mục gốc dự án:

```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

Các giá trị lấy trong Firebase Console:

**Project settings -> General -> Your apps -> Web app -> Firebase SDK configuration**

Sau đó khởi động máy chủ phát triển:

```powershell
npm run dev
```

Mở địa chỉ do Vite hiển thị, thường là `http://localhost:5173`.

## Cấu hình Firebase

Trong Firebase Authentication, bật:

- Email/Password
- Google

Trong Authentication -> Settings -> Authorized domains, thêm các domain chạy ứng dụng nếu cần.

Trong Cloud Firestore, tạo database ở chế độ phù hợp với môi trường đồ án của bạn. Ứng dụng sẽ tự khởi tạo dữ liệu mẫu lần đầu khi mở trang nếu collection `settings/init` chưa được đánh dấu `seeded: true`.

Dữ liệu mẫu được tạo trong các collection:

- `categories`
- `products`
- `promotions`
- `users`
- `orders`
- `settings`
- `carts`
- `addresses`
- `reviews`

Nếu muốn tài khoản truy cập trang quản trị, mở Firestore document `users/{uid}` tương ứng và đặt `role: "admin"`. Tài khoản Google hoặc email chỉ là customer mặc định.

## Các route chính

| Route | Chức năng |
| --- | --- |
| `/` | Trang chủ |
| `/thuc-don` | Thực đơn, tìm kiếm và lọc |
| `/san-pham/:id` | Chi tiết sản phẩm |
| `/khuyen-mai` | Danh sách khuyến mãi |
| `/gio-hang` | Giỏ hàng |
| `/thanh-toan` | Thanh toán, yêu cầu đăng nhập |
| `/tai-khoan` | Hồ sơ và đơn hàng |
| `/dang-nhap` | Đăng nhập |
| `/dang-ky` | Đăng ký |
| `/quen-mat-khau` | Khôi phục mật khẩu |
| `/gioi-thieu` | Giới thiệu |
| `/lien-he` | Liên hệ |
| `/admin` | Dashboard quản trị |
| `/admin/san-pham` | Quản lý sản phẩm |
| `/admin/danh-muc` | Quản lý danh mục |
| `/admin/don-hang` | Quản lý đơn hàng |
| `/admin/khach-hang` | Quản lý khách hàng |
| `/admin/khuyen-mai` | Quản lý khuyến mãi |
| `/admin/bao-cao` | Báo cáo thống kê |

## Cách hoạt động

1. Trang mở sẽ chạy `seedDatabaseIfNeeded()` để tạo dữ liệu mẫu nếu Firestore chưa được đánh dấu đã khởi tạo.
2. `AuthProvider` theo dõi trạng thái đăng nhập Firebase và tải hồ sơ từ collection `users`.
3. `CartProvider` lưu giỏ hàng khách bằng `localStorage`; giỏ của người đăng nhập được đồng bộ với document `carts/{uid}`.
4. Khi đặt hàng, `placeOrder()` chạy Firestore transaction để kiểm tra sản phẩm, tài khoản, khuyến mãi, phí ship, cập nhật lượt dùng mã và số lượng đã bán.
5. Mã khuyến mãi được nhập và kiểm tra ở bước thanh toán; đơn được tạo với trạng thái `pending`.
6. Quản trị viên cập nhật trạng thái đơn theo luồng xử lý; khách hàng có thể theo dõi hoặc hủy đơn.
7. Firestore là nguồn dữ liệu chính cho sản phẩm, danh mục, đơn hàng, người dùng và khuyến mãi.

## Quy tắc dữ liệu và bảo mật

- Trang checkout và hồ sơ cá nhân yêu cầu đăng nhập.
- Trang `/admin` yêu cầu `firebaseUser` và trường `role === "admin"` trong hồ sơ người dùng.
- Người dùng bị khóa không thể giữ phiên đăng nhập; hệ thống đăng xuất và báo lỗi khi phát hiện `isLocked`.
- Không lưu khóa bí mật hoặc token quản trị trong mã nguồn.
- Nên thiết lập Firestore Security Rules trước khi triển khai công khai.
- Nên giới hạn domain và cấu hình Firebase Authorized Domains cho môi trường production.

## Kiểm thử và build

Build production:

```powershell
npm run build
```

Preview bản build:

```powershell
npm run preview
```

Kết quả kiểm tra hiện tại:

- `npm run build` hoàn tất thành công bằng Vite.
- Không có file `.env.local` trong repo, nên chạy mà chưa cấu hình Firebase sẽ báo `FirebaseError: auth/invalid-api-key`.
- Cần cung cấp cấu hình Firebase hợp lệ để tải dữ liệu và test đăng nhập/đặt hàng đầy đủ.

## Triển khai Vercel

Tệp `vercel.json` đã cấu hình rewrite toàn bộ route sang `index.html`, phù hợp với React Router.

1. Import project từ GitHub vào Vercel.
2. Thiết lập các biến `VITE_FIREBASE_*` trong Vercel Environment Variables.
3. Build command: `npm run build`
4. Output directory: `dist`
5. Redeploy sau khi thêm hoặc thay đổi biến môi trường.

## Ghi chú

- File `.env` và `.env.local` được bỏ qua bởi `.gitignore`.
- Không commit API key bí mật nếu hệ thống sử dụng key riêng tư ngoài cấu hình Web Firebase.
- Hình ảnh dữ liệu mẫu sử dụng đường dẫn Unsplash; tài nguyên ngoài có thể phụ thuộc kết nối internet.

## Kiểm thử ứng dụng Burger King Shipper

1. Khách hàng đặt món trên website.
2. Admin xác nhận và phân công tài xế.
3. Shipper đăng nhập và nhận đơn hàng.
4. Shipper bắt đầu giao hàng.
5. Xác nhận thu tiền COD và hoàn thành đơn.
6. Kiểm tra trạng thái đơn hàng trên website khách hàng.
