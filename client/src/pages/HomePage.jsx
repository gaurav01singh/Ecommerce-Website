import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import api from "../api/axios";
import { useStore } from "../context/StoreContext";
import ProductCard from "../components/ProductCard";

export default function HomePage() {
  const { categories } = useStore();
  const [slides, setSlides] = useState([]);
  const [slideIdx, setSlideIdx] = useState(0);
  const [banners, setBanners] = useState([]);
  const [blogs, setBlogs] = useState([]);
  const [activeBlog, setActiveBlog] = useState(null);
  const [activeCat, setActiveCat] = useState("all");
  const [products, setProducts] = useState([]);

  useEffect(() => {
    Promise.all([api.get("/slides"), api.get("/banners"), api.get("/blogs")])
      .then(([sRes, bRes, blRes]) => {
        setSlides(sRes.data?.data || []);
        setBanners(bRes.data?.data || []);
        setBlogs(blRes.data?.data || []);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const query = activeCat === "all" ? "/products?popular=true" : `/products?category=${activeCat}`;
    api
      .get(query)
      .then((res) => setProducts((res.data?.data || []).slice(0, 10)))
      .catch(() => {});
  }, [activeCat]);

  useEffect(() => {
    if (slides.length <= 1) return;
    const t = setInterval(() => setSlideIdx((i) => (i + 1) % slides.length), 5000);
    return () => clearInterval(t);
  }, [slides.length]);

  const primaryBanners = banners.filter((b) => b.section === "primary");
  const secondaryBanners = banners.filter((b) => b.section === "secondary");

  return (
    <div className="w-full px-4 sm:px-5 py-6 space-y-14">
      {/* Hero Slider */}
      {slides.length > 0 && (
        <section className="relative rounded-2xl overflow-hidden bg-slate-900 aspect-[16/10] md:aspect-[21/9]">
          <Link to={slides[slideIdx]?.link || "/products"} className="block w-full h-full">
            <img
              src={slides[slideIdx]?.image}
              alt={slides[slideIdx]?.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-slate-900/25 to-transparent flex items-end p-5 pb-10 sm:p-10 sm:pb-10">
              <div>
                <span className="inline-block px-3 py-1 rounded-full bg-rose-600 text-white text-xs font-semibold mb-2">
                  Featured
                </span>
                <h1 className="text-xl sm:text-4xl font-display font-bold text-white leading-tight max-w-xl">
                  {slides[slideIdx]?.title}
                </h1>
              </div>
            </div>
          </Link>
          {slides.length > 1 && (
            <>
              <button
                type="button"
                aria-label="Previous slide"
                onClick={() => setSlideIdx((i) => (i - 1 + slides.length) % slides.length)}
                className="hidden sm:flex items-center justify-center absolute left-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/85 backdrop-blur-md text-slate-900 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                aria-label="Next slide"
                onClick={() => setSlideIdx((i) => (i + 1) % slides.length)}
                className="hidden sm:flex items-center justify-center absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/85 backdrop-blur-md text-slate-900 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
              <div className="sm:hidden absolute top-3 right-3 flex gap-1.5">
                <button
                  type="button"
                  aria-label="Previous slide"
                  onClick={() => setSlideIdx((i) => (i - 1 + slides.length) % slides.length)}
                  className="p-1.5 rounded-full bg-white/85 backdrop-blur-md text-slate-900"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  aria-label="Next slide"
                  onClick={() => setSlideIdx((i) => (i + 1) % slides.length)}
                  className="p-1.5 rounded-full bg-white/85 backdrop-blur-md text-slate-900"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
              <div className="absolute bottom-3.5 left-1/2 -translate-x-1/2 flex gap-2">
                {slides.map((s, idx) => (
                  <button
                    key={s._id}
                    type="button"
                    onClick={() => setSlideIdx(idx)}
                    className={`h-2 rounded-full transition-all ${
                      idx === slideIdx ? "w-6 bg-rose-600" : "w-2 bg-white/60"
                    }`}
                  />
                ))}
              </div>
            </>
          )}
        </section>
      )}

      {/* Category Strip */}
      <section>
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xl sm:text-2xl font-display font-bold text-slate-900">
            Shop by Category
          </h2>
          <Link to="/products" className="text-sm font-semibold text-rose-600 hover:underline">
            View all
          </Link>
        </div>
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-4">
          {categories.slice(0, 8).map((cat) => (
            <Link
              key={cat._id}
              to={`/products?category=${cat.slug}`}
              className="group flex flex-col items-center text-center p-3 rounded-xl bg-slate-50 border border-slate-200 hover:border-rose-300 transition"
            >
              <img
                src={cat.image}
                alt={cat.name}
                className="w-16 h-16 object-contain group-hover:scale-105 transition-transform"
              />
              <span className="mt-2 text-xs font-semibold text-slate-800 line-clamp-1">
                {cat.name}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Primary Banners */}
      {primaryBanners.length > 0 && (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {primaryBanners.map((b) => (
            <Link
              key={b._id}
              to={b.link || "/products"}
              className="group relative rounded-2xl overflow-hidden border border-slate-200 aspect-[16/7]"
            >
              <img
                src={b.image}
                alt={b.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-slate-900/60 to-transparent flex items-center p-6">
                <h3 className="text-xl font-display font-bold text-white">{b.title}</h3>
              </div>
            </Link>
          ))}
        </section>
      )}

      {/* Popular Products with Category Tabs */}
      <section>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <h2 className="text-xl sm:text-2xl font-display font-bold text-slate-900">
            Popular Products
          </h2>
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setActiveCat("all")}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition ${
                activeCat === "all"
                  ? "bg-rose-600 text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              All Popular
            </button>
            {categories.slice(0, 6).map((cat) => (
              <button
                key={cat._id}
                type="button"
                onClick={() => setActiveCat(cat.slug)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition ${
                  activeCat === cat.slug
                    ? "bg-rose-600 text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {products.length === 0
            ? Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="aspect-[3/4] rounded-xl bg-slate-100 animate-pulse" />
              ))
            : products.map((p) => <ProductCard key={p._id} product={p} />)}
        </div>
      </section>

      {/* Secondary Banners */}
      {secondaryBanners.length > 0 && (
        <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {secondaryBanners.map((b) => (
            <Link
              key={b._id}
              to={b.link || "/products"}
              className="group relative rounded-2xl overflow-hidden border border-slate-200 aspect-[16/9]"
            >
              <img
                src={b.image}
                alt={b.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/65 to-transparent flex items-end p-5">
                <h3 className="text-lg font-display font-bold text-white">{b.title}</h3>
              </div>
            </Link>
          ))}
        </section>
      )}

      {/* Blog Section */}
      {blogs.length > 0 && (
        <section>
          <h2 className="text-xl sm:text-2xl font-display font-bold text-slate-900 mb-6">
            From the Journal
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {blogs.map((blog) => (
              <article
                key={blog._id}
                onClick={() => setActiveBlog(blog)}
                className="cursor-pointer group bg-white border border-slate-200 rounded-xl overflow-hidden hover:border-slate-300 transition"
              >
                <div className="aspect-[16/10] bg-slate-50 overflow-hidden">
                  <img
                    src={blog.image}
                    alt={blog.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="p-4">
                  <span className="text-[11px] text-slate-400">
                    {new Date(blog.createdAt).toLocaleDateString()}
                  </span>
                  <h3 className="mt-1 font-display font-bold text-slate-900 line-clamp-2 group-hover:text-rose-600">
                    {blog.title}
                  </h3>
                  <p className="mt-1.5 text-xs text-slate-500 line-clamp-2">{blog.excerpt}</p>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Blog Modal */}
      {activeBlog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6 relative">
            <button
              type="button"
              onClick={() => setActiveBlog(null)}
              className="absolute top-4 right-4 p-2 rounded-full bg-slate-100 hover:bg-slate-200"
            >
              <X className="w-4 h-4" />
            </button>
            <img
              src={activeBlog.image}
              alt={activeBlog.title}
              className="w-full h-64 object-cover rounded-xl mb-4"
            />
            <h2 className="text-2xl font-display font-bold text-slate-900">{activeBlog.title}</h2>
            <p className="mt-3 text-sm text-slate-600 whitespace-pre-line leading-relaxed">
              {activeBlog.content}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
