import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Heart, Loader2, LogOut, Menu, Search, ShoppingBag, User, X } from "lucide-react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { useStore } from "../context/StoreContext";
import { useDebounce } from "../hooks/useDebounce";

export default function Header() {
  const { user, logout } = useAuth();
  const { categories, settings, cartCount, wishlist } = useStore();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [quickResults, setQuickResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const debouncedSearch = useDebounce(search, 300);
  const searchRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const q = debouncedSearch.trim();
    if (!q) {
      setQuickResults([]);
      setSearching(false);
      return;
    }

    const controller = new AbortController();
    setSearching(true);
    api
      .get(`/products/quick-search?q=${encodeURIComponent(q)}`, { signal: controller.signal })
      .then((res) => {
        setQuickResults(res.data?.data || []);
        setDropdownOpen(true);
      })
      .catch((err) => {
        if (err.name !== "CanceledError" && err.code !== "ERR_CANCELED") {
          setQuickResults([]);
        }
      })
      .finally(() => setSearching(false));

    return () => controller.abort();
  }, [debouncedSearch]);

  useEffect(() => {
    const onClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    const onEsc = (e) => {
      if (e.key === "Escape") setDropdownOpen(false);
    };
    document.addEventListener("mousedown", onClickOutside);
    document.addEventListener("keydown", onEsc);
    return () => {
      document.removeEventListener("mousedown", onClickOutside);
      document.removeEventListener("keydown", onEsc);
    };
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const q = search.trim();
    setDropdownOpen(false);
    navigate(q ? `/products?search=${encodeURIComponent(q)}` : "/products");
  };

  const QuickSearchDropdown = () => {
    if (!dropdownOpen || !search.trim()) return null;
    return (
      <div className="absolute left-0 right-0 top-full mt-2 bg-white border border-slate-200 rounded-2xl shadow-lg overflow-hidden z-50">
        {searching ? (
          <div className="p-4 flex items-center justify-center gap-2 text-xs text-slate-500">
            <Loader2 className="w-4 h-4 animate-spin text-rose-600" />
            Searching catalog...
          </div>
        ) : quickResults.length === 0 ? (
          <div className="p-4 text-center text-xs text-slate-500">
            No products found for &ldquo;{search.trim()}&rdquo;
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {quickResults.map((p) => (
              <Link
                key={p._id}
                to={`/product/${p._id}`}
                onClick={() => setDropdownOpen(false)}
                className="flex items-center gap-3 px-4 py-2.5 hover:bg-slate-50 transition"
              >
                <img
                  src={p.images?.[0] || "/media/iphone-14-pro-1.jpg.webp"}
                  alt={p.name}
                  className="w-10 h-10 rounded-lg object-contain bg-slate-50 border border-slate-200 shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-slate-900 truncate">{p.name}</p>
                  <p className="text-[11px] text-slate-500">{p.category?.name}</p>
                </div>
                <span className="text-xs font-bold text-slate-900 tabular-nums">
                  ₹{Number(p.price).toLocaleString("en-IN")}
                </span>
              </Link>
            ))}
            <button
              type="button"
              onClick={handleSearch}
              className="w-full py-2.5 text-center text-xs font-semibold text-rose-600 bg-slate-50 hover:bg-slate-100"
            >
              View all results for &ldquo;{search.trim()}&rdquo;
            </button>
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      <header className="sticky top-0 z-40 backdrop-blur-md bg-white/90 border-b border-slate-200">
        <div className="w-full px-4 sm:px-5 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="p-2 rounded-lg text-slate-700 hover:bg-slate-100"
              aria-label="Open categories"
            >
              <Menu className="w-5 h-5" />
            </button>
            <Link to="/" className="flex items-center gap-2 shrink-0">
              <img
                src={settings.logoUrl || "/media/vendor-logo-1.webp"}
                alt={settings.siteName}
                className="h-8 w-auto object-contain"
              />
              <span className="font-display font-extrabold text-xl text-slate-900 tracking-tight hidden sm:inline">
                {settings.siteName || "Shopy"}
              </span>
            </Link>
          </div>

          <div ref={searchRef} className="flex-1 max-w-lg hidden md:block relative">
            <form onSubmit={handleSearch} className="relative">
              <input
                type="text"
                value={search}
                onFocus={() => search.trim() && setDropdownOpen(true)}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setDropdownOpen(true);
                }}
                placeholder="Search products"
                className="w-full pl-4 pr-16 py-2 rounded-full bg-slate-100 border border-slate-200 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-rose-600"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setQuickResults([]);
                    setDropdownOpen(false);
                  }}
                  aria-label="Clear search"
                  className="absolute right-10 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                type="submit"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-rose-600 text-white hover:bg-rose-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600"
                aria-label="Search"
              >
                {searching ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Search className="w-4 h-4" />
                )}
              </button>
            </form>
            <QuickSearchDropdown />
          </div>

          <div className="flex items-center gap-2 sm:gap-4">
            <Link
              to="/products"
              className="text-sm font-medium text-slate-700 hover:text-rose-600 hidden lg:inline"
            >
              Shop All
            </Link>

            <Link
              to="/my-list"
              className="relative p-2 rounded-full text-slate-700 hover:bg-slate-100"
              aria-label="Wishlist"
            >
              <Heart className="w-5 h-5" />
              {wishlist.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-4 h-4 px-1 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {wishlist.length}
                </span>
              )}
            </Link>

            <Link
              to="/cart"
              className="relative p-2 rounded-full text-slate-700 hover:bg-slate-100"
              aria-label="Cart"
            >
              <ShoppingBag className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-4 h-4 px-1 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {cartCount}
                </span>
              )}
            </Link>

            {user ? (
              <div className="flex items-center gap-2">
                {user.role === "admin" && (
                  <a
                    href={import.meta.env.VITE_ADMIN_URL || "http://localhost:5174"}
                    className="px-3 py-1.5 rounded-full bg-slate-900 hover:bg-rose-600 text-white text-xs font-semibold transition-colors"
                  >
                    Admin Panel
                  </a>
                )}
                <Link
                  to="/my-orders"
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-slate-200 text-xs font-semibold text-slate-800 hover:border-slate-300"
                >
                  <User className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{user.name.split(" ")[0]}</span>
                </Link>
                <button
                  type="button"
                  onClick={logout}
                  className="p-2 rounded-full text-slate-500 hover:text-rose-600 hover:bg-slate-100"
                  title="Logout"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="px-4 py-1.5 rounded-full bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold transition-colors"
              >
                Sign In
              </Link>
            )}
          </div>
        </div>

        {/* Mobile search bar */}
        <form onSubmit={handleSearch} className="md:hidden px-4 pb-2.5">
          <div className="relative">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products"
              className="w-full pl-4 pr-10 py-2 rounded-full bg-slate-100 border border-slate-200 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-rose-600"
            />
            <button
              type="submit"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-rose-600 text-white"
              aria-label="Search"
            >
              <Search className="w-3.5 h-3.5" />
            </button>
          </div>
        </form>

        {/* Category bar */}
        <div className="border-t border-slate-100 bg-white/80">
          <div className="w-full px-4 sm:px-5 flex items-center gap-5 overflow-x-auto py-2 text-xs font-medium text-slate-600 no-scrollbar">
            {categories.slice(0, 12).map((cat) => (
              <Link
                key={cat._id}
                to={`/products?category=${cat.slug}`}
                className="whitespace-nowrap hover:text-rose-600 transition-colors"
              >
                {cat.name}
              </Link>
            ))}
          </div>
        </div>
      </header>

      {/* Slide-out Category Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-slate-900/40" onClick={() => setDrawerOpen(false)} />
          <aside className="relative w-72 max-w-full bg-white h-full shadow-xl flex flex-col z-10">
            <div className="p-4 border-b border-slate-200 flex items-center justify-between">
              <span className="font-display font-bold text-slate-900">All Categories</span>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-3 overflow-y-auto flex-1 space-y-1">
              <Link
                to="/products"
                onClick={() => setDrawerOpen(false)}
                className="block px-3 py-2 rounded-lg text-sm font-semibold text-rose-600 hover:bg-rose-50"
              >
                All Products
              </Link>
              {categories.map((cat) => (
                <Link
                  key={cat._id}
                  to={`/products?category=${cat.slug}`}
                  onClick={() => setDrawerOpen(false)}
                  className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-slate-700 hover:bg-slate-100"
                >
                  <img src={cat.image} alt={cat.name} className="w-7 h-7 rounded object-cover" />
                  <span>{cat.name}</span>
                </Link>
              ))}
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
