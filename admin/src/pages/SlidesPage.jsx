import { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import api from "../api/axios";

export default function SlidesPage() {
  const [slides, setSlides] = useState([]);
  const [title, setTitle] = useState("");
  const [link, setLink] = useState("/products");
  const [file, setFile] = useState(null);

  const load = () => api.get("/slides").then((res) => setSlides(res.data.data || []));
  useEffect(() => { load(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    fd.append("title", title);
    fd.append("link", link);
    if (file) fd.append("image", file);
    try {
      await api.post("/slides", fd);
      toast.success("Slide added");
      setTitle("");
      setFile(null);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to add slide");
    }
  };

  const handleDelete = async (id) => {
    await api.delete(`/slides/${id}`);
    toast.success("Slide deleted");
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-display font-bold text-slate-900">Home Slides</h1>
      <form onSubmit={handleCreate} className="bg-white border border-slate-200 rounded-xl p-5 flex flex-wrap gap-3 items-center">
        <input placeholder="Slide Title" value={title} onChange={(e) => setTitle(e.target.value)} className="px-3 py-2 rounded-lg border border-slate-200 text-sm flex-1 min-w-44" />
        <input placeholder="Target Link" value={link} onChange={(e) => setLink(e.target.value)} className="px-3 py-2 rounded-lg border border-slate-200 text-sm w-44" />
        <input required type="file" accept="image/*" onChange={(e) => setFile(e.target.files[0])} className="text-xs" />
        <button type="submit" className="px-4 py-2 rounded-lg bg-rose-600 text-white text-xs font-semibold">Add Slide</button>
      </form>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {slides.map((s) => (
          <div key={s._id} className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <img src={s.image} alt={s.title} className="w-full h-44 object-cover" />
            <div className="p-3.5 flex items-center justify-between">
              <div>
                <p className="font-semibold text-sm text-slate-900">{s.title || "Untitled Slide"}</p>
                <p className="text-xs text-slate-500">{s.link}</p>
              </div>
              <button type="button" onClick={() => handleDelete(s._id)} className="p-1.5 text-slate-400 hover:text-red-600">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
