import React from "react";
import { Link } from "react-router-dom";
import { ShoppingCart, Flame, Sparkles } from "lucide-react";
import { Product } from "../../types";
import { formatVND } from "../../utils/format";
import { useCart } from "../../hooks/useCart";

interface Props {
  product: Product;
}

export const ProductCard: React.FC<Props> = ({ product }) => {
  const { addToCart } = useCart();
  const hasDiscount = Boolean(product.salePrice && product.salePrice > 0 && product.salePrice < product.price);
  const displayPrice = hasDiscount ? product.salePrice! : product.price;

  return (
    <div className="bg-white rounded-2xl border border-bk-brown/10 overflow-hidden shadow-sm hover:shadow-lg transition-all duration-200 flex flex-col group">
      <Link to={`/san-pham/${product.id}`} className="relative h-48 bg-bk-creamLight overflow-hidden block">
        <img
          src={product.image}
          alt={product.name}
          className={`w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 ${
            !product.inStock ? "grayscale opacity-65" : ""
          }`}
        />

        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {!product.inStock && (
            <span className="bg-gray-800 text-white text-xs font-bold px-2.5 py-1 rounded-full">
              Hết hàng
            </span>
          )}
          {product.inStock && hasDiscount && (
            <span className="bg-bk-red text-white text-xs font-bold px-2.5 py-1 rounded-full">
              Giảm {Math.round(((product.price - product.salePrice!) / product.price) * 100)}%
            </span>
          )}
          {product.inStock && product.isBestSeller && (
            <span className="bg-bk-orange text-bk-brown text-xs font-bold px-2.5 py-1 rounded-full inline-flex items-center gap-1">
              <Flame className="w-3 h-3" /> Bán chạy
            </span>
          )}
          {product.inStock && product.isNew && (
            <span className="bg-emerald-600 text-white text-xs font-bold px-2.5 py-1 rounded-full inline-flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> Mới
            </span>
          )}
        </div>
      </Link>

      <div className="p-4 flex flex-col flex-1">
        <span className="text-[11px] font-bold text-bk-brown/50 uppercase tracking-wider">
          {product.code}
        </span>
        <Link
          to={`/san-pham/${product.id}`}
          className="font-extrabold text-bk-brown text-base mt-0.5 hover:text-bk-red line-clamp-1"
        >
          {product.name}
        </Link>
        <p className="text-xs text-bk-brown/70 mt-1.5 line-clamp-2 flex-1">
          {product.description}
        </p>

        <div className="mt-4 pt-3 border-t border-bk-brown/10 flex items-center justify-between gap-2">
          <div>
            <span className="block text-lg font-black text-bk-red">{formatVND(displayPrice)}</span>
            {hasDiscount && (
              <span className="block text-xs text-gray-400 line-through">
                {formatVND(product.price)}
              </span>
            )}
          </div>

          <button
            disabled={!product.inStock}
            onClick={() => addToCart(product, 1, product.sideOptions?.[0] || "")}
            className={`px-3.5 py-2 rounded-full text-xs font-bold inline-flex items-center gap-1.5 transition-all ${
              product.inStock
                ? "bg-bk-red hover:bg-bk-redDark text-white active:scale-95"
                : "bg-gray-200 text-gray-500 cursor-not-allowed"
            }`}
          >
            <ShoppingCart className="w-3.5 h-3.5" />
            {product.inStock ? "Đặt món" : "Hết hàng"}
          </button>
        </div>
      </div>
    </div>
  );
};