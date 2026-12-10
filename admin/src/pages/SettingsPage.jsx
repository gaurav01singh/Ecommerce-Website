import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import api from "../api/axios";

export default function SettingsPage() {
  const [siteName, setSiteName] = useState("Shopy");
  const [logoUrl, setLogoUrl] = useState("");
  const [file, setFile] = useState(null);

  useEffect(() => {
    api.get("/settings/logo").then((res) => {
      if (res.data?.data) {
        setSiteName(res.data.data.siteName || "Shopy");
        setLogoUrl(res.data.data.logoUrl || "");
      }
    });
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    fd.append("siteName", siteName);
    if (file) fd.append("image", file);
    try {
      const { data } = await api.put("/settings/logo", fd);
      setLogoUrl(data.data.logoUrl);
      toast.success("Site settings updated");
    } catch {
      toast.error("Failed to update settings");
    }
  };

  return (
    <div className="max-w-xl space-y-6">
      <h1 className="text-2xl font-display font-bold text-slate-900">Logo &amp; Site Settings</h1>
      <form onSubmit={handleSave} className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Store Name</label>
          <input value={siteName} onChange={(e) => setSiteName(e.target.value)} className="w-full px-3.5 py-2 rounded-lg border border-slate-200 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-2">Current Logo</label>
          {logoUrl && <img src={logoUrl} alt="Logo" className="h-14 object-contain p-2 bg-slate-50 rounded-lg border border-slate-200 mb-3" />}
          <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files[0])} className="text-xs" />
        </div>
        <button type="submit" className="px-5 py-2.5 rounded-lg bg-rose-600 text-white text-sm font-semibold">
          Save Settings
        </button>
      </form>
    </div>
  );
}
