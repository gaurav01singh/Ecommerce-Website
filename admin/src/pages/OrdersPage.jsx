import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import api from "../api/axios";

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    api.get("/orders").then((res) => setOrders(res.data.data || []));
  }, []);

  const updateStatus = async (id, orderStatus) => {
    try {
      await api.patch(`/orders/${id}/status`, { orderStatus });
      setOrders((prev) => prev.map((o) => (o._id === id ? { ...o, orderStatus } : o)));
      toast.success("Order status updated");
    } catch {
      toast.error("Failed to update status");
    }
  };

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-display font-bold text-slate-900">Orders Management</h1>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase">
              <tr>
                <th className="p-3">Order</th>
                <th className="p-3">Customer</th>
                <th className="p-3">Shipping Address</th>
                <th className="p-3">Payment</th>
                <th className="p-3">Total</th>
                <th className="p-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orders.map((o) => (
                <tr key={o._id}>
                  <td className="p-3 font-mono">#{o._id.slice(-8).toUpperCase()}</td>
                  <td className="p-3">
                    <p className="font-semibold text-slate-900">{o.user?.name}</p>
                    <p className="text-slate-500">{o.user?.email}</p>
                  </td>
                  <td className="p-3 text-slate-600">
                    {o.shippingAddress?.street}, {o.shippingAddress?.city} ({o.shippingAddress?.pincode})
                  </td>
                  <td className="p-3">
                    {o.paymentMethod} <span className="text-slate-400">({o.paymentStatus})</span>
                  </td>
                  <td className="p-3 font-bold tabular-nums">₹{o.totalAmount}</td>
                  <td className="p-3">
                    <select
                      value={o.orderStatus}
                      onChange={(e) => updateStatus(o._id, e.target.value)}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold"
                    >
                      {["Pending", "Confirmed", "Shipped", "Delivered", "Cancelled"].map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
