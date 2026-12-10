import { useEffect, useState } from "react";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import toast from "react-hot-toast";
import api from "../api/axios";

const EMPTY = { name: "", description: "", category: "", price: "", oldPrice: "", stock: "", sizes: "", isPopular: false };

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("");
  const [selectedIds, setSelectedIds] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [files, setFiles] = useState([]);

  const load = async () => {
    const [pRes, cRes] = await Promise.all([api.get("/products"), api.get("/categories")]);
    setProducts(pRes.data.data || []);
    setCategories(cRes.data.data || []);
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY, category: categories[0]?._id || "" });
    setFiles([]);
    setModalOpen(true);
  };

  const openEdit = (p) => {
    setEditingId(p._id);
    setForm({
      name: p.name,
      description: p.description,
      category: p.category?._id || "",
      price: p.price,
      oldPrice: p.oldPrice || "",
      stock: p.stock,
      sizes: (p.sizes || []).join(", "),
      isPopular: p.isPopular,
    });
    setFiles([]);
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    for (const f of files) fd.append("images", f);

    try {
      if (editingId) {
        await api.put(`/products/${editingId}`, fd);
        toast.success("Product updated");
      } else {
        await api.post("/products", fd);
        toast.success("Product created");
      }
      setModalOpen(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Save failed");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this product?")) return;
    try {
      await api.delete(`/products/${id}`);
      toast.success("Product deleted");
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Delete failed");
    }
  };

  const handleBulkDelete = async () => {
    if (!window.confirm(`Delete ${selectedIds.length} products?`)) return;
    try {
      await api.post("/products/bulk-delete", { ids: selectedIds });
      toast.success("Bulk delete completed");
      setSelectedIds([]);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Bulk delete failed");
    }
  };

  const filtered = products.filter((p) => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase());
    const matchCat = !catFilter || p.category?._id === catFilter;
    return matchSearch && matchCat;
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-display font-bold text-slate-900">Products</h1>
        <div className="flex items-center gap-2">
          {selectedIds.length > 0 && (
            <button
              type="button"
              onClick={handleBulkDelete}
              className="px-3.5 py-2 rounded-lg bg-red-600 text-white text-xs font-semibold flex items-center gap-1.5"
            >
              <Trash2 className="w-4 h-4" /> Bulk Delete ({selectedIds.length})
            </button>
          )}
          <button
            type="button"
            onClick={openCreate}
            className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" /> Add Product
          </button>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex flex-wrap gap-3">
          <input
            placeholder="Search by product name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="px-3 py-2 rounded-lg border border-slate-200 text-xs flex-1 min-w-48"
          />
          <select
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value)}
            className="px-3 py-2 rounded-lg border border-slate-200 text-xs"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c._id} value={c._id}>{c.name}</option>
            ))}
          </select>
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
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((p) => (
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
                  <td className="p-3 font-medium text-slate-900 flex items-center gap-2.5">
                    <img src={p.images?.[0]} alt="" className="w-9 h-9 rounded object-cover bg-slate-50" />
                    <span>{p.name}</span>
                  </td>
                  <td className="p-3 text-slate-600">{p.category?.name}</td>
                  <td className="p-3 font-semibold tabular-nums">₹{p.price}</td>
                  <td className="p-3 tabular-nums">{p.stock}</td>
                  <td className="p-3 text-right space-x-2">
                    <button type="button" onClick={() => openEdit(p)} className="p-1.5 text-slate-500 hover:text-blue-600">
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button type="button" onClick={() => handleDelete(p._id)} className="p-1.5 text-slate-500 hover:text-red-600">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form onSubmit={handleSubmit} className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 relative max-h-[90vh] overflow-y-auto">
            <button type="button" onClick={() => setModalOpen(false)} className="absolute top-4 right-4 p-1.5 rounded-lg hover:bg-slate-100">
              <X className="w-4 h-4" />
            </button>
            <h2 className="font-display font-bold text-lg text-slate-900">
              {editingId ? "Edit Product" : "New Product"}
            </h2>
            <input required placeholder="Product Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm" />
            <textarea required rows={3} placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm" />
            <select required value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm">
              {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
            <div className="grid grid-cols-3 gap-3">
              <input required type="number" placeholder="Price" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-200 text-sm" />
              <input type="number" placeholder="Old Price" value={form.oldPrice} onChange={(e) => setForm({ ...form, oldPrice: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-200 text-sm" />
              <input required type="number" placeholder="Stock" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-200 text-sm" />
            </div>
            <input placeholder="Sizes (comma separated, e.g. S, M, L)" value={form.sizes} onChange={(e) => setForm({ ...form, sizes: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm" />
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={form.isPopular} onChange={(e) => setForm({ ...form, isPopular: e.target.checked })} />
              Featured / Popular Product
            </label>
            <input type="file" multiple accept="image/*" onChange={(e) => setFiles(Array.from(e.target.files))} className="text-xs" />
            <button type="submit" className="w-full py-2.5 rounded-lg bg-rose-600 text-white text-sm font-semibold">
              {editingId ? "Update Product" : "Create Product"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
