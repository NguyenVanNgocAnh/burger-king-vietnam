import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
  where
} from "firebase/firestore";
import { db } from "../../services/firebase";
import { useAuth } from "../../hooks/useAuth";
import { useCart } from "../../hooks/useCart";
import { cancelCustomerOrder } from "../../services/orderService";
import { Address, Order, Product } from "../../types";
import { formatDateTime, formatVND, isValidVNPhone, ORDER_STATUS_META } from "../../utils/format";
import { User, MapPin, Package, KeyRound, RotateCcw, XCircle, Trash2 } from "lucide-react";
import toast from "react-hot-toast";

export const ProfilePage: React.FC = () => {
  const { profile, firebaseUser, updateProfileInfo, changePassword, resetPassword } = useAuth();
  const { addToCart } = useCart();
  const navigate = useNavigate();

  const [tab, setTab] = useState<"info" | "addresses" | "orders">("orders");
  const [fullName, setFullName] = useState(profile?.fullName || "");
  const [phone, setPhone] = useState(profile?.phone || "");
  const [newPassword, setNewPassword] = useState("");

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [newAddrName, setNewAddrName] = useState("");
  const [newAddrPhone, setNewAddrPhone] = useState("");
  const [newAddrText, setNewAddrText] = useState("");

  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (profile) {
      setFullName(profile.fullName);
      setPhone(profile.phone);
    }
  }, [profile]);

  useEffect(() => {
    if (!firebaseUser) return;
    const qOrders = query(
      collection(db, "orders"),
      where("userId", "==", firebaseUser.uid),
      orderBy("createdAt", "desc")
    );
    const unsub = onSnapshot(qOrders, (snap) => {
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Order));
      setOrders(list);
      setSelectedOrder((prev) => (prev ? list.find((o) => o.id === prev.id) || prev : null));
    });
    return () => unsub();
  }, [firebaseUser]);

  const fetchAddresses = async () => {
    if (!firebaseUser) return;
    const snap = await getDocs(query(collection(db, "addresses"), where("userId", "==", firebaseUser.uid)));
    setAddresses(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Address)));
  };

  useEffect(() => {
    fetchAddresses();
  }, [firebaseUser]);

  const handleUpdateInfo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || (phone && !isValidVNPhone(phone))) {
      toast.error("Thông tin họ tên hoặc SĐT chưa hợp lệ!");
      return;
    }
    try {
      await updateProfileInfo(fullName, phone);
      toast.success("Đã cập nhật thông tin cá nhân!");
    } catch {
      toast.error("Không thể cập nhật thông tin.");
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      toast.error("Mật khẩu mới phải từ 6 ký tự!");
      return;
    }
    try {
      await changePassword(newPassword);
      setNewPassword("");
      toast.success("Đổi mật khẩu thành công!");
    } catch {
      toast.error("Phiên đăng nhập đã cũ. Hãy dùng chức năng gửi email đặt lại mật khẩu!");
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser || !newAddrName.trim() || !isValidVNPhone(newAddrPhone) || !newAddrText.trim()) {
      toast.error("Vui lòng nhập đầy đủ thông tin địa chỉ hợp lệ!");
      return;
    }
    await addDoc(collection(db, "addresses"), {
      userId: firebaseUser.uid,
      recipientName: newAddrName.trim(),
      phone: newAddrPhone.trim(),
      fullAddress: newAddrText.trim(),
      isDefault: addresses.length === 0
    });
    setNewAddrName("");
    setNewAddrPhone("");
    setNewAddrText("");
    fetchAddresses();
    toast.success("Đã thêm địa chỉ giao hàng!");
  };

  const handleSetDefaultAddress = async (addrId: string) => {
    for (const a of addresses) {
      await updateDoc(doc(db, "addresses", a.id), { isDefault: a.id === addrId });
    }
    fetchAddresses();
    toast.success("Đã đặt làm địa chỉ mặc định");
  };

  const handleDeleteAddress = async (addrId: string) => {
    await deleteDoc(doc(db, "addresses", addrId));
    fetchAddresses();
    toast.success("Đã xóa địa chỉ");
  };

  const handleCancelOrder = async (orderId: string) => {
    if (!window.confirm("Bạn chắc chắn muốn hủy đơn hàng này?")) return;
    try {
      await cancelCustomerOrder(orderId);
      toast.success("Đã hủy đơn hàng.");
    } catch {
      toast.error("Không thể hủy đơn hàng này.");
    }
  };

  const handleReorder = async (order: Order) => {
    try {
      const prodSnap = await getDocs(collection(db, "products"));
      const allProds = prodSnap.docs.map((d) => ({ id: d.id, ...d.data() } as Product));
      let addedCount = 0;

      for (const item of order.items) {
        const prod = allProds.find((p) => p.id === item.productId);
        if (prod && prod.isActive && prod.inStock) {
          addToCart(prod, item.quantity, item.selectedSide || "", item.note || "");
          addedCount++;
        }
      }

      if (addedCount > 0) navigate("/gio-hang");
      else toast.error("Các món trong đơn cũ hiện đã hết hàng.");
    } catch {
      toast.error("Lỗi khi đặt lại đơn hàng.");
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-black mb-6">TÀI KHOẢN CỦA TÔI</h1>

      <div className="flex flex-wrap gap-2 mb-6">
        <button
          onClick={() => setTab("orders")}
          className={`px-5 py-2.5 rounded-full text-sm font-bold inline-flex items-center gap-2 ${
            tab === "orders" ? "bg-bk-red text-white" : "bg-white border border-bk-brown/15"
          }`}
        >
          <Package className="w-4 h-4" /> Lịch sử đơn hàng ({orders.length})
        </button>
        <button
          onClick={() => setTab("info")}
          className={`px-5 py-2.5 rounded-full text-sm font-bold inline-flex items-center gap-2 ${
            tab === "info" ? "bg-bk-red text-white" : "bg-white border border-bk-brown/15"
          }`}
        >
          <User className="w-4 h-4" /> Thông tin & Mật khẩu
        </button>
        <button
          onClick={() => setTab("addresses")}
          className={`px-5 py-2.5 rounded-full text-sm font-bold inline-flex items-center gap-2 ${
            tab === "addresses" ? "bg-bk-red text-white" : "bg-white border border-bk-brown/15"
          }`}
        >
          <MapPin className="w-4 h-4" /> Sổ địa chỉ ({addresses.length})
        </button>
      </div>

      {tab === "orders" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            {orders.length === 0 ? (
              <div className="bg-white rounded-2xl p-10 text-center border border-bk-brown/10">
                Bạn chưa có đơn hàng nào.
              </div>
            ) : (
              orders.map((o) => {
                const meta = ORDER_STATUS_META[o.status];
                return (
                  <div
                    key={o.id}
                    className="bg-white rounded-2xl p-5 border border-bk-brown/10 shadow-sm space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="font-black text-bk-red">{o.orderCode}</span>
                        <span className="text-xs text-bk-brown/60 ml-3">{formatDateTime(o.createdAt)}</span>
                      </div>
                      <span className={`text-xs font-bold px-3 py-1 rounded-full border ${meta.colorClass}`}>
                        {meta.label}
                      </span>
                    </div>

                    <p className="text-xs text-bk-brown/80">
                      {o.items.map((i) => `${i.quantity}x ${i.name}`).join(" • ")}
                    </p>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-bk-brown/10">
                      <span className="font-black text-base text-bk-brown">
                        Tổng: {formatVND(o.totalAmount)}
                      </span>
                      <div className="flex flex-wrap gap-2">
                        <button
                          onClick={() => setSelectedOrder(o)}
                          className="px-3.5 py-1.5 rounded-full text-xs font-bold bg-bk-cream hover:bg-bk-orange/40"
                        >
                          Xem chi tiết
                        </button>
                        {o.status === "pending" && (
                          <button
                            onClick={() => handleCancelOrder(o.id)}
                            className="px-3.5 py-1.5 rounded-full text-xs font-bold bg-red-100 text-bk-red inline-flex items-center gap-1"
                          >
                            <XCircle className="w-3.5 h-3.5" /> Hủy đơn
                          </button>
                        )}
                        <button
                          onClick={() => handleReorder(o)}
                          className="px-3.5 py-1.5 rounded-full text-xs font-bold bg-bk-brown text-white inline-flex items-center gap-1"
                        >
                          <RotateCcw className="w-3.5 h-3.5" /> Đặt lại
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <div className="bg-white rounded-3xl p-6 border border-bk-brown/10 h-fit">
            {selectedOrder ? (
              <div className="space-y-3 text-sm">
                <h3 className="font-black text-lg text-bk-red">Chi tiết {selectedOrder.orderCode}</h3>
                <p><strong>Trạng thái:</strong> {ORDER_STATUS_META[selectedOrder.status].label}</p>
                {selectedOrder.cancelReason && (
                  <p className="text-red-600"><strong>Lý do hủy:</strong> {selectedOrder.cancelReason}</p>
                )}
                <p><strong>Người nhận:</strong> {selectedOrder.recipientName} ({selectedOrder.phone})</p>
                <p><strong>Địa chỉ:</strong> {selectedOrder.address}</p>
                <p><strong>Thanh toán:</strong> {selectedOrder.paymentMethod}</p>

                <div className="border-t border-bk-brown/10 pt-3 space-y-1.5">
                  {selectedOrder.items.map((it, i) => (
                    <div key={i} className="flex justify-between text-xs">
                      <span>{it.quantity}x {it.name}</span>
                      <span className="font-bold">{formatVND(it.unitPrice * it.quantity)}</span>
                    </div>
                  ))}
                </div>
                <div className="border-t border-bk-brown/10 pt-2 flex justify-between font-black text-base text-bk-red">
                  <span>Tổng tiền</span>
                  <span>{formatVND(selectedOrder.totalAmount)}</span>
                </div>
              </div>
            ) : (
              <p className="text-sm text-bk-brown/60 text-center py-8">
                Chọn "Xem chi tiết" ở một đơn hàng để theo dõi đầy đủ thông tin.
              </p>
            )}
          </div>
        </div>
      )}

      {tab === "info" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <form onSubmit={handleUpdateInfo} className="bg-white rounded-3xl p-6 border border-bk-brown/10 space-y-4">
            <h2 className="font-black text-lg">Thông tin cá nhân</h2>
            <div>
              <label className="block text-xs font-bold mb-1">Email</label>
              <input
                type="email"
                value={profile?.email || ""}
                disabled
                className="w-full px-4 py-2.5 rounded-xl bg-gray-100 border border-gray-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Họ và tên</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-bk-brown/20 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Số điện thoại</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-bk-brown/20 text-sm"
              />
            </div>
            <button type="submit" className="bk-btn-primary px-6 py-2.5 text-sm">
              Lưu thay đổi
            </button>
          </form>

          <form onSubmit={handleChangePassword} className="bg-white rounded-3xl p-6 border border-bk-brown/10 space-y-4">
            <h2 className="font-black text-lg flex items-center gap-2">
              <KeyRound className="w-5 h-5 text-bk-red" /> Bảo mật & Mật khẩu
            </h2>
            <div>
              <label className="block text-xs font-bold mb-1">Mật khẩu mới</label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Tối thiểu 6 ký tự"
                className="w-full px-4 py-2.5 rounded-xl border border-bk-brown/20 text-sm"
              />
            </div>
            <div className="flex flex-wrap gap-3">
              <button type="submit" className="bk-btn-primary px-5 py-2.5 text-sm">
                Đổi mật khẩu
              </button>
              <button
                type="button"
                onClick={async () => {
                  if (profile?.email) {
                    await resetPassword(profile.email);
                    toast.success("Đã gửi email đặt lại mật khẩu!");
                  }
                }}
                className="bk-btn-orange px-5 py-2.5 text-sm"
              >
                Gửi email đặt lại mật khẩu
              </button>
            </div>
          </form>
        </div>
      )}

      {tab === "addresses" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-3">
            {addresses.map((a) => (
              <div key={a.id} className="bg-white rounded-2xl p-4 border border-bk-brown/10 flex justify-between gap-3">
                <div>
                  <p className="font-bold text-sm">
                    {a.recipientName} – {a.phone}{" "}
                    {a.isDefault && (
                      <span className="ml-2 text-[11px] bg-green-100 text-green-700 px-2 py-0.5 rounded-full">
                        Mặc định
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-bk-brown/75 mt-1">{a.fullAddress}</p>
                  {!a.isDefault && (
                    <button
                      onClick={() => handleSetDefaultAddress(a.id)}
                      className="text-xs font-bold text-bk-red mt-2 hover:underline"
                    >
                      Đặt làm mặc định
                    </button>
                  )}
                </div>
                <button onClick={() => handleDeleteAddress(a.id)} className="text-gray-400 hover:text-bk-red h-fit">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          <form onSubmit={handleAddAddress} className="bg-white rounded-3xl p-6 border border-bk-brown/10 space-y-3 h-fit">
            <h3 className="font-black text-lg">Thêm địa chỉ mới</h3>
            <input
              type="text"
              value={newAddrName}
              onChange={(e) => setNewAddrName(e.target.value)}
              placeholder="Tên người nhận"
              className="w-full px-4 py-2.5 rounded-xl border border-bk-brown/20 text-sm"
            />
            <input
              type="tel"
              value={newAddrPhone}
              onChange={(e) => setNewAddrPhone(e.target.value)}
              placeholder="Số điện thoại"
              className="w-full px-4 py-2.5 rounded-xl border border-bk-brown/20 text-sm"
            />
            <input
              type="text"
              value={newAddrText}
              onChange={(e) => setNewAddrText(e.target.value)}
              placeholder="Địa chỉ chi tiết"
              className="w-full px-4 py-2.5 rounded-xl border border-bk-brown/20 text-sm"
            />
            <button type="submit" className="bk-btn-primary px-6 py-2.5 text-sm">
              Thêm địa chỉ
            </button>
          </form>
        </div>
      )}
    </div>
  );
};