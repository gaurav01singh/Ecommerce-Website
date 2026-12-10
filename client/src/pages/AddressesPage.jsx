import { useState } from "react";
import { MapPin, Plus, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

const EMPTY_FORM = {
  label: "Home",
  fullName: "",
  phone: "",
  street: "",
  landmark: "",
  city: "",
  state: "",
  pincode: "",
  isDefault: false,
};

export default function AddressesPage() {
  const { user, fetchMe } = useAuth();
  const [form, setForm] = useState(EMPTY_FORM);
  const [showForm, setShowForm] = useState(false);

  const addresses = user?.addresses || [];

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      await api.post("/users/address", form);
      await fetchMe();
      toast.success("Address saved");
      setForm(EMPTY_FORM);
      setShowForm(false);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to save address");
    }
  };

  const handleSetDefault = async (id) => {
    try {
      await api.put(`/users/address/${id}`, { isDefault: true });
      await fetchMe();
      toast.success("Default address updated");
    } catch (err) {
      toast.error(err.response?.data?.message || "Update failed");
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/users/address/${id}`);
      await fetchMe();
      toast.success("Address deleted");
    } catch (err) {
      toast.error(err.response?.data?.message || "Delete failed");
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-display font-bold text-slate-900">Saved Addresses</h1>
        <button
          type="button"
          onClick={() => setShowForm((s) => !s)}
          className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> Add Address
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSave} className="mb-8 p-6 rounded-2xl border border-slate-200 bg-slate-50 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input
            placeholder="Label (Home / Office)"
            value={form.label}
            onChange={(e) => setForm({ ...form, label: e.target.value })}
            className="px-3.5 py-2 rounded-lg border border-slate-200 bg-white text-sm"
          />
          <input
            required
            placeholder="Full Name"
            value={form.fullName}
            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            className="px-3.5 py-2 rounded-lg border border-slate-200 bg-white text-sm"
          />
          <input
            required
            placeholder="Phone"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className="px-3.5 py-2 rounded-lg border border-slate-200 bg-white text-sm"
          />
          <input
            required
            placeholder="Pincode"
            value={form.pincode}
            onChange={(e) => setForm({ ...form, pincode: e.target.value })}
            className="px-3.5 py-2 rounded-lg border border-slate-200 bg-white text-sm"
          />
          <input
            required
            placeholder="Street Address"
            value={form.street}
            onChange={(e) => setForm({ ...form, street: e.target.value })}
            className="sm:col-span-2 px-3.5 py-2 rounded-lg border border-slate-200 bg-white text-sm"
          />
          <input
            placeholder="Landmark"
            value={form.landmark}
            onChange={(e) => setForm({ ...form, landmark: e.target.value })}
            className="px-3.5 py-2 rounded-lg border border-slate-200 bg-white text-sm"
          />
          <input
            required
            placeholder="City"
            value={form.city}
            onChange={(e) => setForm({ ...form, city: e.target.value })}
            className="px-3.5 py-2 rounded-lg border border-slate-200 bg-white text-sm"
          />
          <input
            required
            placeholder="State"
            value={form.state}
            onChange={(e) => setForm({ ...form, state: e.target.value })}
            className="px-3.5 py-2 rounded-lg border border-slate-200 bg-white text-sm"
          />
          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={form.isDefault}
              onChange={(e) => setForm({ ...form, isDefault: e.target.checked })}
            />
            Set as default address
          </label>
          <div className="sm:col-span-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg bg-rose-600 text-white text-xs font-semibold"
            >
              Save Address
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {addresses.map((addr) => (
          <div key={addr._id} className="p-5 rounded-xl border border-slate-200 bg-white flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1 text-xs font-bold uppercase text-slate-700">
                  <MapPin className="w-3.5 h-3.5 text-rose-600" /> {addr.label}
                </span>
                {addr.isDefault && (
                  <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-semibold">
                    Default
                  </span>
                )}
              </div>
              <p className="mt-2 font-semibold text-slate-900 text-sm">{addr.fullName}</p>
              <p className="text-xs text-slate-600 mt-1">
                {addr.street}, {addr.landmark && `${addr.landmark}, `}
                {addr.city}, {addr.state} - {addr.pincode}
              </p>
              <p className="text-xs text-slate-500 mt-1">Phone: {addr.phone}</p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
              {!addr.isDefault ? (
                <button
                  type="button"
                  onClick={() => handleSetDefault(addr._id)}
                  className="text-xs font-semibold text-rose-600 hover:underline"
                >
                  Set Default
                </button>
              ) : (
                <span />
              )}
              <button
                type="button"
                onClick={() => handleDelete(addr._id)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-red-600"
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
