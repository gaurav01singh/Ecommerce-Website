import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";

const STATUS_STYLES = {
  Pending: "bg-amber-50 text-amber-700 border-amber-200",
  Confirmed: "bg-blue-50 text-blue-700 border-blue-200",
  Shipped: "bg-indigo-50 text-indigo-700 border-indigo-200",
  Delivered: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Cancelled: "bg-red-50 text-red-700 border-red-200",
};

export default function MyOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/orders/my-orders")
      .then((res) => setOrders(res.data?.data || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-display font-bold text-slate-900">My Orders</h1>
        <Link to="/my-account/addresses" className="text-xs font-semibold text-rose-600 hover:underline">
          Manage Addresses
        </Link>
      </div>

      {loading ? (
        <div className="space-y-4 animate-pulse">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-32 rounded-2xl bg-slate-100 border border-slate-200" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="text-center py-16 bg-slate-50 rounded-2xl border border-slate-200">
          <p className="text-slate-600 font-medium">You haven&apos;t placed any orders yet.</p>
          <Link
            to="/products"
            className="inline-block mt-4 px-5 py-2 rounded-xl bg-rose-600 text-white text-sm font-semibold"
          >
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order._id} className="p-5 rounded-2xl border border-slate-200 bg-white space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
                <div>
                  <span className="text-xs text-slate-500">Order #{order._id.slice(-8).toUpperCase()}</span>
                  <p className="text-xs text-slate-400">
                    {new Date(order.createdAt).toLocaleString()} • {order.paymentMethod} ({order.paymentStatus})
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span
                    className={`px-3 py-1 rounded-full border text-xs font-semibold ${
                      STATUS_STYLES[order.orderStatus] || STATUS_STYLES.Pending
                    }`}
                  >
                    {order.orderStatus}
                  </span>
                  <span className="font-bold text-slate-900 tabular-nums">
                    ₹{Number(order.totalAmount).toLocaleString("en-IN")}
                  </span>
                </div>
              </div>

              <div className="space-y-2.5">
                {order.items.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-3">
                    <img
                      src={item.image || "/media/iphone-14-pro-1.jpg.webp"}
                      alt={item.name}
                      className="w-12 h-12 rounded-lg object-cover bg-slate-50 border border-slate-200"
                    />
                    <div className="flex-1 text-sm">
                      <p className="font-medium text-slate-900">{item.name}</p>
                      <p className="text-xs text-slate-500">
                        Qty: {item.quantity} {item.size && `• Size: ${item.size}`}
                      </p>
                    </div>
                    <span className="text-sm font-semibold text-slate-800 tabular-nums">
                      ₹{Number(item.price * item.quantity).toLocaleString("en-IN")}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
