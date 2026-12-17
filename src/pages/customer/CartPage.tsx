import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { Trash2, Plus, Minus, ArrowRight, ShoppingBag } from "lucide-react";
import { useCart } from "../../hooks/useCart";
import { formatVND } from "../../utils/format";

export const CartPage: React.FC = () => {
  const { items, subtotal, updateQuantity, removeItem, clearCart } = useCart();
  const navigate = useNavigate();

  const estimatedShip = subtotal === 0 || subtotal >= 200000 ? 0 : 20000;

  if (items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <div className="w-20 h-20 rounded-full bg-white mx-auto flex items-center justify-center mb-4 shadow-sm">
          <ShoppingBag className="w-10 h-10 text-bk-orange" />
        </div>
        <h1 className="text-2xl font-black mb-2">Giỏ hàng của bạn đang trống</h1>
        <p className="text-sm text-bk-brown/70 mb-6">
          Hãy chọn cho mình những chiếc burger nướng lửa thơm ngon nhé!
        </p>
        <Link to="/thuc-don" className="bk-btn-primary px-7 py-3 inline-block">
          Khám phá thực đơn
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-black">GIỎ HÀNG CỦA BẠN</h1>
        <button onClick={clearCart} className="text-sm font-bold text-bk-red hover:underline">
          Xóa tất cả
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-3">
          {items.map((item) => (
            <div
              key={item.cartItemId}
              className="bg-white rounded-2xl p-4 border border-bk-brown/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
            >
              <div className="flex items-center gap-4">
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-20 h-20 rounded-xl object-cover bg-bk-creamLight"
                />
                <div>
                  <h3 className="font-extrabold text-base">{item.name}</h3>
                  {item.selectedSide && (
                    <p className="text-xs text-bk-brown/70">Kèm: {item.selectedSide}</p>
                  )}
                  {item.note && (
                    <p className="text-xs text-bk-brown/70 italic">Ghi chú: {item.note}</p>
                  )}
                  <p className="text-sm font-black text-bk-red mt-1">{formatVND(item.unitPrice)}</p>
                </div>
              </div>

              <div className="flex items-center gap-4 self-end sm:self-center">
                <div className="inline-flex items-center border border-bk-brown/20 rounded-full bg-bk-creamLight px-1.5 py-0.5">
                  <button
                    onClick={() => updateQuantity(item.cartItemId, item.quantity - 1)}
                    className="p-1.5 hover:text-bk-red"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="px-3 font-bold text-sm">{item.quantity}</span>
                  <button
                    onClick={() => updateQuantity(item.cartItemId, item.quantity + 1)}
                    className="p-1.5 hover:text-bk-red"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <span className="font-black text-base min-w-[95px] text-right">
                  {formatVND(item.unitPrice * item.quantity)}
                </span>

                <button
                  onClick={() => removeItem(item.cartItemId)}
                  className="p-2 text-gray-400 hover:text-bk-red"
                  title="Xóa món"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-3xl p-6 border border-bk-brown/10 h-fit shadow-sm">
          <h2 className="text-lg font-black mb-4">TÓM TẮT ĐƠN HÀNG</h2>
          <div className="space-y-2.5 text-sm pb-4 border-b border-bk-brown/10">
            <div className="flex justify-between">
              <span className="text-bk-brown/75">Tạm tính</span>
              <span className="font-bold">{formatVND(subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-bk-brown/75">Phí giao hàng dự kiến</span>
              <span className="font-bold">
                {estimatedShip === 0 ? "Miễn phí" : formatVND(estimatedShip)}
              </span>
            </div>
            {subtotal < 200000 && (
              <p className="text-xs text-bk-orange font-semibold">
                Mua thêm {formatVND(200000 - subtotal)} để được miễn phí giao hàng!
              </p>
            )}
          </div>

          <div className="flex justify-between items-center py-4 text-lg font-black">
            <span>Ước tính</span>
            <span className="text-bk-red">{formatVND(subtotal + estimatedShip)}</span>
          </div>

          <button
            onClick={() => navigate("/thanh-toan")}
            className="w-full bk-btn-primary py-3.5 inline-flex items-center justify-center gap-2"
          >
            Tiến hành đặt hàng <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};