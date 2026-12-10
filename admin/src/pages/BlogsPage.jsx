import { useEffect, useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import api from "../api/axios";

export default function BlogsPage() {
  const [blogs, setBlogs] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ title: "", excerpt: "", content: "" });
  const [file, setFile] = useState(null);

  const load = () => api.get("/blogs").then((res) => setBlogs(res.data.data || []));
  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    fd.append("title", form.title);
    fd.append("excerpt", form.excerpt);
    fd.append("content", form.content);
    if (file) fd.append("image", file);
    try {
      if (editingId) {
        await api.put(`/blogs/${editingId}`, fd);
        toast.success("Blog updated");
      } else {
        await api.post("/blogs", fd);
        toast.success("Blog published");
      }
      setEditingId(null);
      setForm({ title: "", excerpt: "", content: "" });
      setFile(null);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to save blog");
    }
  };

  const handleDelete = async (id) => {
    await api.delete(`/blogs/${id}`);
    toast.success("Blog deleted");
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-display font-bold text-slate-900">Blogs</h1>
      <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
        <input required placeholder="Blog Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm" />
        <input placeholder="Short Excerpt" value={form.excerpt} onChange={(e) => setForm({ ...form, excerpt: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm" />
        <textarea required rows={3} placeholder="Blog Content" value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm" />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files[0])} className="text-xs" />
          <button type="submit" className="px-5 py-2 rounded-lg bg-rose-600 text-white text-xs font-semibold">
            {editingId ? "Update Blog" : "Publish Blog"}
          </button>
        </div>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {blogs.map((b) => (
          <div key={b._id} className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col">
            <img src={b.image} alt={b.title} className="w-full h-36 object-cover" />
            <div className="p-4 flex-1 flex flex-col justify-between">
              <div>
                <h3 className="font-semibold text-sm text-slate-900">{b.title}</h3>
                <p className="text-xs text-slate-500 mt-1 line-clamp-2">{b.excerpt}</p>
              </div>
              <div className="mt-3 flex justify-end gap-2">
                <button type="button" onClick={() => { setEditingId(b._id); setForm({ title: b.title, excerpt: b.excerpt, content: b.content }); }} className="p-1.5 text-slate-400 hover:text-blue-600">
                  <Pencil className="w-4 h-4" />
                </button>
                <button type="button" onClick={() => handleDelete(b._id)} className="p-1.5 text-slate-400 hover:text-red-600">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
