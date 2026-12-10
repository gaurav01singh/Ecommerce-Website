import { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import api from "../api/axios";

export default function BannersPage() {
  const [banners, setBanners] = useState([]);
  const [title, setTitle] = useState("");
  const [link, setLink] = useState("/products");
  const [section, setSection] = useState("primary");
  const [file, setFile] = useState(null);

  const load = () => api.get("/banners").then((res) => setBanners(res.data.data || []));
  useEffect(() => { load(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    fd.append("title", title);
    fd.append("link", link);
    fd.append("section", section);
    if (file) fd.append("image", file);
    try {
      await api.post("/banners", fd);
      toast.success("Banner added");
      setTitle("");
      setFile(null);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to add banner");
    }
  };

  const handleDelete = async (id) => {
    await api.delete(`/banners/${id}`);
    toast.success("Banner deleted");
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-display font-bold text-slate-900">Promotional Banners</h1>
      <form onSubmit={handleCreate} className="bg-white border border-slate-200 rounded-xl p-5 flex flex-wrap gap-3 items-center">
        <input placeholder="Banner Title" value={title} onChange={(e) => setTitle(e.target.value)} className="px-3 py-2 rounded-lg border border-slate-200 text-sm flex-1 min-w-40" />
        <input placeholder="Link" value={link} onChange={(e) => setLink(e.target.value)} className="px-3 py-2 rounded-lg border border-slate-200 text-sm w-36" />
        <select value={section} onChange={(e) => setSection(e.target.value)} className="px-3 py-2 rounded-lg border border-slate-200 text-sm">
          <option value="primary">Primary Set (Banner 1)</option>
          <option value="secondary">Secondary Set (Banner 2)</option>
        </select>
        <input required type="file" accept="image/*" onChange={(e) => setFile(e.target.files[0])} className="text-xs" />
        <button type="submit" className="px-4 py-2 rounded-lg bg-rose-600 text-white text-xs font-semibold">Add Banner</button>
      </form>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {banners.map((b) => (
          <div key={b._id} className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <img src={b.image} alt={b.title} className="w-full h-36 object-cover" />
            <div className="p-3.5 flex items-center justify-between">
              <div>
                <span className="text-[10px] uppercase font-bold text-rose-600">{b.section}</span>
                <p className="font-semibold text-sm text-slate-900">{b.title || "Banner"}</p>
              </div>
              <button type="button" onClick={() => handleDelete(b._id)} className="p-1.5 text-slate-400 hover:text-red-600">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
