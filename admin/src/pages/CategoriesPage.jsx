import { useEffect, useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import api from "../api/axios";

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState("");
  const [file, setFile] = useState(null);
  const [editingId, setEditingId] = useState(null);

  const load = async () => {
    const { data } = await api.get("/categories");
    setCategories(data.data || []);
  };

  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    fd.append("name", name);
    if (file) fd.append("image", file);
    try {
      if (editingId) {
        await api.put(`/categories/${editingId}`, fd);
        toast.success("Category updated");
      } else {
        await api.post("/categories", fd);
        toast.success("Category created");
      }
      setName("");
      setFile(null);
      setEditingId(null);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this category?")) return;
    try {
      await api.delete(`/categories/${id}`);
      toast.success("Category deleted");
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Delete failed");
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-display font-bold text-slate-900">Categories</h1>

      <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-xl p-5 flex flex-wrap items-center gap-3">
        <input
          required
          placeholder="Category Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="px-3.5 py-2 rounded-lg border border-slate-200 text-sm flex-1 min-w-48"
        />
        <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files[0])} className="text-xs" />
        <button type="submit" className="px-5 py-2 rounded-lg bg-rose-600 text-white text-xs font-semibold">
          {editingId ? "Update Category" : "Add Category"}
        </button>
      </form>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
        {categories.map((c) => (
          <div key={c._id} className="bg-white border border-slate-200 rounded-xl p-4 flex items-center justify-between gap-2">
            <div className="flex items-center gap-3 min-w-0">
              <img src={c.image} alt={c.name} className="w-10 h-10 rounded-lg object-cover bg-slate-50" />
              <span className="text-sm font-semibold text-slate-900 truncate">{c.name}</span>
            </div>
            <div className="flex gap-1">
              <button
                type="button"
                onClick={() => { setEditingId(c._id); setName(c.name); }}
                className="p-1.5 text-slate-400 hover:text-blue-600"
              >
                <Pencil className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => handleDelete(c._id)}
                className="p-1.5 text-slate-400 hover:text-red-600"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
