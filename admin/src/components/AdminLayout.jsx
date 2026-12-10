import { useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import {
  ExternalLink,
  FileText,
  FolderTree,
  Image,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Settings,
  ShoppingCart,
  Sliders,
  Users,
  X,
} from "lucide-react";
import { useAdminAuth } from "../context/AdminAuthContext";

const NAV_ITEMS = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/products", label: "Products", icon: Package },
  { to: "/categories", label: "Categories", icon: FolderTree },
  { to: "/orders", label: "Orders", icon: ShoppingCart },
  { to: "/users", label: "Users", icon: Users },
  { to: "/slides", label: "Home Slides", icon: Sliders },
  { to: "/banners", label: "Banners", icon: Image },
  { to: "/blogs", label: "Blogs", icon: FileText },
  { to: "/settings", label: "Logo & Settings", icon: Settings },
];

export default function AdminLayout() {
  const { admin, logout } = useAdminAuth();
  const [open, setOpen] = useState(false);

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-slate-900 text-slate-300 w-[260px]">
      <div className="p-5 border-b border-slate-800 flex items-center justify-between">
        <span className="font-display font-extrabold text-white text-lg tracking-tight">
          Shopy <span className="text-rose-500">Admin</span>
        </span>
        <button type="button" onClick={() => setOpen(false)} className="lg:hidden text-slate-400">
          <X className="w-5 h-5" />
        </button>
      </div>
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition border-l-2 ${
                  isActive
                    ? "bg-slate-800 text-white border-rose-600"
                    : "border-transparent text-slate-400 hover:text-white hover:bg-slate-800/60"
                }`
              }
            >
              <Icon className="w-4 h-4" />
              {item.label}
            </NavLink>
          );
        })}
      </nav>
      <div className="px-3 pb-2">
        <a
          href={import.meta.env.VITE_CLIENT_URL || "http://localhost:5173"}
          target="_blank"
          rel="noreferrer"
          className="flex items-center justify-between px-3.5 py-2 rounded-lg text-xs font-semibold text-slate-300 bg-slate-800/70 hover:bg-slate-800 hover:text-white transition"
        >
          <span>View Storefront</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
      <div className="p-4 border-t border-slate-800 flex items-center justify-between">
        <div className="truncate">
          <p className="text-xs font-semibold text-white truncate">{admin?.name}</p>
          <p className="text-[11px] text-slate-400 truncate">{admin?.email}</p>
        </div>
        <button
          type="button"
          onClick={logout}
          className="p-2 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800"
          title="Logout"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-slate-100">
      <aside className="hidden lg:block shrink-0">
        <div className="sticky top-0 h-screen">
          <SidebarContent />
        </div>
      </aside>

      {open && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-slate-900/50" onClick={() => setOpen(false)} />
          <div className="relative z-10 h-full">
            <SidebarContent />
          </div>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-14 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between lg:hidden">
          <button type="button" onClick={() => setOpen(true)} className="p-2 rounded-lg hover:bg-slate-100">
            <Menu className="w-5 h-5" />
          </button>
          <span className="font-display font-bold text-slate-900">Shopy Admin</span>
          <span className="w-8" />
        </header>
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
