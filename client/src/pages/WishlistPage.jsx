import { Link } from "react-router-dom";
import { Heart, ShoppingBag, Trash2 } from "lucide-react";
import { useStore } from "../context/StoreContext";

export default function WishlistPage() {
  const { wishlist, addToCart, toggleWishlist } = useStore();

  const handleMoveToCart = async (product) => {
    const ok = await addToCart(product._id, product.sizes?.[0] || "", 1);
    if (ok) await toggleWishlist(product._id);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="text-2xl font-display font-bold text-slate-900 mb-6">My Wishlist</h1>

      {wishlist.length === 0 ? (
        <div className="text-center py-20 bg-slate-50 rounded-2xl border border-slate-200">
          <Heart className="w-10 h-10 mx-auto text-slate-300" />
          <p className="mt-3 text-slate-600 font-medium">Your wishlist is empty.</p>
          <Link
            to="/products"
            className="inline-block mt-4 px-5 py-2 rounded-xl bg-rose-600 text-white text-sm font-semibold"
          >
            Explore Products
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {wishlist.map((p) => (
            <div key={p._id} className="border border-slate-200 rounded-xl overflow-hidden bg-white flex flex-col">
              <Link to={`/product/${p._id}`} className="aspect-[3/4] bg-slate-50 overflow-hidden">
                <img
                  src={p.images?.[0] || "/media/iphone-14-pro-1.jpg.webp"}
                  alt={p.name}
                  className="w-full h-full object-cover"
                />
              </Link>
              <div className="p-3.5 flex-1 flex flex-col">
                <Link to={`/product/${p._id}`} className="text-sm font-semibold text-slate-900 line-clamp-2">
                  {p.name}
                </Link>
                <span className="mt-1 text-sm font-bold text-slate-900 tabular-nums">
                  ₹{Number(p.price).toLocaleString("en-IN")}
                </span>
                <div className="mt-auto pt-3 flex gap-2">
                  <button
                    type="button"
                    onClick={() => handleMoveToCart(p)}
                    className="flex-1 py-2 rounded-lg bg-slate-900 hover:bg-rose-600 text-white text-xs font-semibold flex items-center justify-center gap-1"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" /> Move to Cart
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleWishlist(p._id)}
                    className="p-2 rounded-lg border border-slate-200 text-slate-500 hover:text-red-600"
                    aria-label="Remove"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
