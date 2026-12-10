import { Link, useNavigate } from "react-router-dom";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useStore } from "../context/StoreContext";

export default function CartPage() {
  const { cart, updateCartItem, removeCartItem } = useStore();
  const navigate = useNavigate();
  const items = cart?.items || [];

  const subtotal = items.reduce(
    (sum, i) => sum + (i.product?.price || 0) * (i.quantity || 1),
    0
  );
  const shipping = subtotal > 999 || subtotal === 0 ? 0 : 99;
  const total = subtotal + shipping;

  if (items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <ShoppingBag className="w-12 h-12 mx-auto text-slate-300" />
        <h1 className="mt-4 text-2xl font-display font-bold text-slate-900">Your cart is empty</h1>
        <p className="mt-1 text-sm text-slate-500">Add items from the storefront to get started.</p>
        <Link
          to="/products"
          className="inline-block mt-6 px-6 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold"
        >
          Browse Products
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="text-2xl font-display font-bold text-slate-900 mb-6">Shopping Cart</h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-4">
          {items.map((item) => {
            const p = item.product || {};
            return (
              <div
                key={item._id}
                className="flex flex-col sm:flex-row gap-4 p-4 rounded-xl border border-slate-200 bg-white"
              >
                <Link to={`/product/${p._id}`} className="w-24 h-28 bg-slate-50 rounded-lg overflow-hidden shrink-0">
                  <img
                    src={p.images?.[0] || "/media/iphone-14-pro-1.jpg.webp"}
                    alt={p.name}
                    className="w-full h-full object-cover"
                  />
                </Link>

                <div className="flex-1 flex flex-col justify-between">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <Link to={`/product/${p._id}`} className="font-semibold text-slate-900 hover:text-rose-600">
                        {p.name}
                      </Link>
                      <p className="mt-0.5 text-sm font-bold text-slate-900 tabular-nums">
                        ₹{Number(p.price || 0).toLocaleString("en-IN")}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeCartItem(item._id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50"
                      aria-label="Remove item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-4">
                    {p.sizes?.length > 0 && (
                      <select
                        value={item.size || p.sizes[0]}
                        onChange={(e) => updateCartItem(item._id, { size: e.target.value })}
                        className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700"
                      >
                        {p.sizes.map((sz) => (
                          <option key={sz} value={sz}>
                            Size: {sz}
                          </option>
                        ))}
                      </select>
                    )}

                    <div className="flex items-center border border-slate-200 rounded-lg">
                      <button
                        type="button"
                        onClick={() =>
                          item.quantity > 1 && updateCartItem(item._id, { quantity: item.quantity - 1 })
                        }
                        className="p-1.5 text-slate-600 hover:bg-slate-50"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-3 text-xs font-semibold tabular-nums">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateCartItem(item._id, { quantity: item.quantity + 1 })}
                        className="p-1.5 text-slate-600 hover:bg-slate-50"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="lg:col-span-4">
          <div className="p-6 rounded-2xl border border-slate-200 bg-slate-50 space-y-4 sticky top-28">
            <h2 className="font-display font-bold text-lg text-slate-900">Order Summary</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span className="tabular-nums font-medium">₹{subtotal.toLocaleString("en-IN")}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Shipping</span>
                <span className="tabular-nums font-medium">
                  {shipping === 0 ? "Free" : `₹${shipping}`}
                </span>
              </div>
              <div className="border-t border-slate-200 pt-2 flex justify-between text-base font-bold text-slate-900">
                <span>Total</span>
                <span className="tabular-nums">₹{total.toLocaleString("en-IN")}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => navigate("/checkout")}
              className="w-full py-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold transition"
            >
              Proceed to Checkout
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
