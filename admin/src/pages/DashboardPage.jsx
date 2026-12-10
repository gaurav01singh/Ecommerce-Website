import { useEffect, useState } from "react";
import { Bar, BarChart, Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { FolderTree, Package, ShoppingCart, Trash2, Users } from "lucide-react";
import toast from "react-hot-toast";
import api from "../api/axios";

export default function DashboardPage() {
  const [analytics, setAnalytics] = useState({ kpis: {}, monthly: [] });
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [search, setSearch] = useState("");

  const loadData = async () => {
    try {
      const [aRes, pRes, oRes] = await Promise.all([
        api.get("/admin/analytics"),
        api.get("/products"),
        api.get("/orders"),
      ]);
      setAnalytics(aRes.data.data || { kpis: {}, monthly: [] });
      setProducts(pRes.data.data || []);
      setOrders(oRes.data.data || []);
    } catch {
      toast.error("Failed to load dashboard data");
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return;
    if (!window.confirm(`Delete ${selectedIds.length} selected products?`)) return;
    try {
      await api.post("/products/bulk-delete", { ids: selectedIds });
      toast.success("Selected products deleted");
      setSelectedIds([]);
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || "Bulk delete failed");
    }
  };

  const handleStatusChange = async (orderId, orderStatus) => {
    try {
      await api.patch(`/orders/${orderId}/status`, { orderStatus });
      toast.success("Order status updated");
      setOrders((prev) => prev.map((o) => (o._id === orderId ? { ...o, orderStatus } : o)));
    } catch {
      toast.error("Failed to update status");
    }
  };

  const filteredProducts = products
    .filter((p) => p.name.toLowerCase().includes(search.toLowerCase()))
    .slice(0, 8);

  const kpis = [
    { label: "Total Users", value: analytics.kpis.totalUsers ?? 0, icon: Users, color: "text-blue-600 bg-blue-50" },
    { label: "Total Orders", value: analytics.kpis.totalOrders ?? 0, icon: ShoppingCart, color: "text-rose-600 bg-rose-50" },
    { label: "Total Products", value: analytics.kpis.totalProducts ?? 0, icon: Package, color: "text-emerald-600 bg-emerald-50" },
    { label: "Categories", value: analytics.kpis.totalCategories ?? 0, icon: FolderTree, color: "text-amber-600 bg-amber-50" },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-display font-bold text-slate-900">Dashboard Overview</h1>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <div key={k.label} className="bg-white border border-slate-200 rounded-xl p-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-slate-500">{k.label}</p>
                <p className="mt-1 text-2xl font-display font-extrabold text-slate-900 tabular-nums">
                  {k.value}
                </p>
              </div>
              <div className={`p-3 rounded-xl ${k.color}`}>
                <Icon className="w-5 h-5" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <h2 className="font-display font-bold text-slate-900 mb-4">Monthly Total Sales (₹)</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics.monthly}>
                <XAxis dataKey="month" stroke="#64748B" fontSize={12} />
                <YAxis stroke="#64748B" fontSize={12} />
                <Tooltip />
                <Bar dataKey="sales" fill="#E11D48" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <h2 className="font-display font-bold text-slate-900 mb-4">Monthly User Growth</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={analytics.monthly}>
                <XAxis dataKey="month" stroke="#64748B" fontSize={12} />
                <YAxis stroke="#64748B" fontSize={12} />
                <Tooltip />
                <Area type="monotone" dataKey="users" stroke="#0F172A" fill="#CBD5E1" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Product Quick Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display font-bold text-slate-900">Quick Product Management</h2>
          <div className="flex items-center gap-2">
            <input
              placeholder="Search products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs"
            />
            {selectedIds.length > 0 && (
              <button
                type="button"
                onClick={handleBulkDelete}
                className="px-3 py-1.5 rounded-lg bg-red-600 text-white text-xs font-semibold flex items-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" /> Delete ({selectedIds.length})
              </button>
            )}
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase">
              <tr>
                <th className="p-3 w-8" />
                <th className="p-3">Product</th>
                <th className="p-3">Category</th>
                <th className="p-3">Price</th>
                <th className="p-3">Stock</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredProducts.map((p) => (
                <tr key={p._id} className="hover:bg-slate-50">
                  <td className="p-3">
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(p._id)}
                      onChange={(e) =>
                        setSelectedIds((prev) =>
                          e.target.checked ? [...prev, p._id] : prev.filter((id) => id !== p._id)
                        )
                      }
                    />
                  </td>
                  <td className="p-3 font-medium text-slate-900 flex items-center gap-2">
                    <img src={p.images?.[0]} alt="" className="w-8 h-8 rounded object-cover" />
                    {p.name}
                  </td>
                  <td className="p-3 text-slate-600">{p.category?.name}</td>
                  <td className="p-3 font-semibold tabular-nums">₹{p.price}</td>
                  <td className="p-3 tabular-nums">{p.stock}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="p-4 border-b border-slate-200">
          <h2 className="font-display font-bold text-slate-900">Recent Orders</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase">
              <tr>
                <th className="p-3">Order ID</th>
                <th className="p-3">Customer</th>
                <th className="p-3">Total</th>
                <th className="p-3">Payment</th>
                <th className="p-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orders.slice(0, 6).map((o) => (
                <tr key={o._id}>
                  <td className="p-3 font-mono">#{o._id.slice(-6).toUpperCase()}</td>
                  <td className="p-3">{o.user?.name || "Customer"}</td>
                  <td className="p-3 font-semibold tabular-nums">₹{o.totalAmount}</td>
                  <td className="p-3">{o.paymentMethod}</td>
                  <td className="p-3">
                    <select
                      value={o.orderStatus}
                      onChange={(e) => handleStatusChange(o._id, e.target.value)}
                      className="px-2 py-1 rounded border border-slate-200 text-xs"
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
