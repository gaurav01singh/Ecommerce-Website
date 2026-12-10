import { Link } from "react-router-dom";
import { Heart, ShoppingBag, Star } from "lucide-react";
import { useStore } from "../context/StoreContext";

export default function ProductCard({ product }) {
  const { addToCart, toggleWishlist, isInWishlist } = useStore();
  const wishlisted = isInWishlist(product._id);
  const discount =
    product.oldPrice > product.price
      ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)
      : 0;

  return (
    <div className="group flex flex-col bg-white border border-slate-200 rounded-xl overflow-hidden hover:border-slate-300 transition-colors">
      <div className="relative aspect-[3/4] bg-slate-50 overflow-hidden">
        <Link to={`/product/${product._id}`} className="block w-full h-full">
          <img
            src={product.images?.[0] || "/media/iphone-14-pro-1.jpg.webp"}
            alt={product.name}
            className="w-full h-full object-contain p-3 group-hover:scale-105 transition-transform duration-300"
            loading="lazy"
          />
        </Link>

        {discount > 0 && (
          <span className="absolute top-3 left-3 bg-rose-600 text-white text-[11px] font-semibold px-2 py-0.5 rounded-full">
            -{discount}%
          </span>
        )}

        <button
          type="button"
          onClick={() => toggleWishlist(product._id)}
          aria-label="Toggle wishlist"
          className={`absolute top-3 right-3 p-2 rounded-full bg-white/90 backdrop-blur-sm border border-slate-200 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600 ${
            wishlisted ? "text-rose-600" : "text-slate-600 hover:text-rose-600"
          }`}
        >
          <Heart className={`w-4 h-4 ${wishlisted ? "fill-rose-600" : ""}`} />
        </button>

        <button
          type="button"
          onClick={() => addToCart(product._id, product.sizes?.[0] || "", 1)}
          className="absolute inset-x-3 bottom-3 py-2 px-3 rounded-lg bg-slate-900/90 hover:bg-rose-600 text-white text-xs font-semibold flex items-center justify-center gap-1.5 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600 transition-all duration-200"
        >
          <ShoppingBag className="w-3.5 h-3.5" />
          Add to Cart
        </button>
      </div>

      <div className="p-3.5 flex flex-col flex-1">
        <span className="text-xs text-slate-500 font-medium">
          {product.category?.name || "Collection"}
        </span>
        <Link
          to={`/product/${product._id}`}
          className="mt-1 text-sm font-semibold text-slate-900 line-clamp-2 hover:text-rose-600 transition-colors"
        >
          {product.name}
        </Link>

        <div className="mt-2 flex items-center gap-1 text-xs text-slate-500">
          <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
          <span className="font-medium text-slate-700 tabular-nums">
            {Number(product.rating || 4.5).toFixed(1)}
          </span>
          <span>({product.numReviews || 1})</span>
        </div>

        <div className="mt-auto pt-3 flex items-baseline gap-2">
          <span className="text-base font-bold text-slate-900 tabular-nums">
            ₹{Number(product.price).toLocaleString("en-IN")}
          </span>
          {product.oldPrice > product.price && (
            <span className="text-xs text-slate-400 line-through tabular-nums">
              ₹{Number(product.oldPrice).toLocaleString("en-IN")}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
