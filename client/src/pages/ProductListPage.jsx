import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Flame, SlidersHorizontal, Sparkles, Star, TrendingUp, X } from "lucide-react";
import api from "../api/axios";
import { useStore } from "../context/StoreContext";
import ProductCard from "../components/ProductCard";
import Seo, { SITE_URL, toAbsoluteUrl } from "../components/Seo";

const TOPICS = [
  { label: "Top Rated 4★+", type: "rating", value: "4" },
  { label: "Under ₹5,000", type: "price", value: 5000 },
  { label: "Smartphones", type: "category", value: "smartphones" },
  { label: "Laptops", type: "category", value: "laptops" },
  { label: "Mens Watches", type: "category", value: "mens-watches" },
  { label: "Womens Dresses", type: "category", value: "womens-dresses" },
  { label: "Home Decor", type: "category", value: "home-decoration" },
  { label: "Beauty", type: "category", value: "beauty" },
];

export default function ProductListPage() {
  const { categories, settings } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const [selectedCats, setSelectedCats] = useState(() => {
    const c = searchParams.get("category");
    return c ? [c] : [];
  });
  const [maxPrice, setMaxPrice] = useState(500000);
  const [minRating, setMinRating] = useState("");
  const [sort, setSort] = useState("featured");
  const [products, setProducts] = useState([]);
  const [trending, setTrending] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const urlCategory = searchParams.get("category") || "";
  const searchQuery = searchParams.get("search") || "";

  useEffect(() => {
    if (urlCategory) {
      setSelectedCats([urlCategory]);
    }
  }, [urlCategory]);

  useEffect(() => {
    api
      .get("/products?popular=true&sort=rating")
      .then((res) => setTrending((res.data?.data || []).slice(0, 5)))
      .catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (selectedCats.length > 0) params.set("categories", selectedCats.join(","));
    if (maxPrice < 500000) params.set("maxPrice", String(maxPrice));
    if (minRating) params.set("minRating", String(minRating));
    if (searchQuery) params.set("search", searchQuery);
    if (sort !== "featured") params.set("sort", sort);

    api
      .get(`/products?${params.toString()}`)
      .then((res) => setProducts(res.data?.data || []))
      .finally(() => setLoading(false));
  }, [selectedCats, maxPrice, minRating, searchQuery, sort]);

  const toggleCat = (slug) => {
    setSelectedCats((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  };

  const applyTopic = (topic) => {
    if (topic.type === "category") {
      setSelectedCats([topic.value]);
    } else if (topic.type === "rating") {
      setMinRating(topic.value);
    } else if (topic.type === "price") {
      setMaxPrice(topic.value);
    }
  };

  const clearFilters = () => {
    setSelectedCats([]);
    setMaxPrice(500000);
    setMinRating("");
    setSort("featured");
    setSearchParams({});
  };

  const FilterPanel = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="font-display font-bold text-slate-900">Filters</h3>
        <button
          type="button"
          onClick={clearFilters}
          className="text-xs font-semibold text-rose-600 hover:underline"
        >
          Reset
        </button>
      </div>

      <div>
        <h4 className="text-xs font-semibold text-slate-500 mb-3">Categories</h4>
        <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
          {categories.map((cat) => (
            <label
              key={cat._id}
              className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer hover:text-slate-900"
            >
              <input
                type="checkbox"
                checked={selectedCats.includes(cat.slug)}
                onChange={() => toggleCat(cat.slug)}
                className="rounded border-slate-300 text-rose-600 focus:ring-rose-600"
              />
              <span className="truncate">{cat.name}</span>
            </label>
          ))}
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-2">
          <span>Max Price</span>
          <span className="tabular-nums text-rose-600">₹{maxPrice.toLocaleString("en-IN")}</span>
        </div>
        <input
          type="range"
          min={500}
          max={500000}
          step={500}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full accent-rose-600"
        />
      </div>

      <div>
        <h4 className="text-xs font-semibold text-slate-500 mb-3">Customer rating</h4>
        <div className="space-y-2">
          {[4, 3, 2].map((r) => (
            <label key={r} className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
              <input
                type="radio"
                name="rating"
                checked={String(minRating) === String(r)}
                onChange={() => setMinRating(String(r))}
                className="text-rose-600 focus:ring-rose-600"
              />
              <span className="flex items-center gap-1">
                {r} <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" /> &amp; up
              </span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );

  const activeCatObj =
    selectedCats.length === 1
      ? categories.find((c) => c.slug === selectedCats[0])
      : null;
  const pageTitle = searchQuery
    ? `Search results for "${searchQuery}"`
    : activeCatObj
      ? `${activeCatObj.name} Online`
      : "All Products";
  const pageDescription = searchQuery
    ? `Browse products matching "${searchQuery}" on ${settings?.siteName || "Shopy"}.`
    : activeCatObj
      ? `Shop ${activeCatObj.name} online in India at ${settings?.siteName || "Shopy"}. Compare prices in INR (₹), customer ratings, and stock availability.`
      : `Explore all products on ${settings?.siteName || "Shopy"} — smartphones, laptops, watches, fashion, beauty, and home essentials with Razorpay, PayPal & COD.`;
  const canonicalPath =
    activeCatObj && !searchQuery
      ? `/products?category=${encodeURIComponent(activeCatObj.slug)}`
      : "/products";
  const listSchemas = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
        { "@type": "ListItem", position: 2, name: "Products", item: `${SITE_URL}/products` },
        ...(activeCatObj
          ? [
              {
                "@type": "ListItem",
                position: 3,
                name: activeCatObj.name,
                item: `${SITE_URL}/products?category=${encodeURIComponent(activeCatObj.slug)}`,
              },
            ]
          : []),
      ],
    },
    ...(products.length > 0 && !searchQuery
      ? [
          {
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            name: pageTitle,
            description: pageDescription,
            url: `${SITE_URL}${canonicalPath}`,
            mainEntity: {
              "@type": "ItemList",
              itemListElement: products.slice(0, 20).map((p, idx) => ({
                "@type": "ListItem",
                position: idx + 1,
                url: `${SITE_URL}/product/${p._id}`,
                name: p.name,
                image: toAbsoluteUrl(p.images?.[0]),
              })),
            },
          },
        ]
      : []),
  ];

  return (
    <div className="w-full px-4 sm:px-5 py-6">
      <Seo
        title={pageTitle}
        description={pageDescription}
        canonical={canonicalPath}
        image={activeCatObj?.image || products[0]?.images?.[0]}
        siteName={settings?.siteName || "Shopy"}
        noIndex={Boolean(searchQuery)}
        jsonLd={listSchemas}
      />
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-display font-bold text-slate-900">
            {searchQuery ? `Results for "${searchQuery}"` : "All Products"}
          </h1>
          <p className="text-sm text-slate-500 tabular-nums">{products.length} products found</p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileFilterOpen(true)}
            className="lg:hidden flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-200 text-sm font-semibold text-slate-700"
          >
            <SlidersHorizontal className="w-4 h-4" /> Filters
          </button>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="px-3.5 py-2 rounded-lg border border-slate-200 text-sm text-slate-700 bg-white focus:outline-none focus:border-rose-600"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="rating">Highest Rated</option>
          </select>
        </div>
      </div>

      {/* Full-width 3-column layout: Wider Left Filters + Center Product Grid + Right Trending & Topics Rail */}
      <div className="mt-6 flex gap-4 items-start">
        {/* Left Sidebar (wider: 288px-320px) */}
        <aside className="hidden lg:block w-72 2xl:w-80 shrink-0 bg-slate-50 border border-slate-200 rounded-xl p-5 sticky top-28">
          <FilterPanel />
        </aside>

        {/* Center Product Grid */}
        <div className="flex-1 min-w-0">
          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="aspect-[3/4] rounded-xl bg-slate-100 animate-pulse" />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-20 bg-slate-50 rounded-2xl border border-slate-200">
              <p className="text-slate-600 font-medium">No products match your filters.</p>
              <button
                type="button"
                onClick={clearFilters}
                className="mt-3 px-4 py-2 rounded-lg bg-rose-600 text-white text-sm font-semibold"
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
              {products.map((p) => (
                <ProductCard key={p._id} product={p} />
              ))}
            </div>
          )}
        </div>

        {/* Right Rail: Trending Now & Popular Topics */}
        <aside className="hidden xl:flex flex-col gap-5 w-72 2xl:w-80 shrink-0 sticky top-28">
          {/* Trending Now */}
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-3.5">
              <TrendingUp className="w-4 h-4 text-rose-600" />
              <h3 className="font-display font-bold text-sm text-slate-900">Trending Now</h3>
            </div>
            <div className="space-y-3">
              {trending.map((item, idx) => (
                <Link
                  key={item._id}
                  to={`/product/${item._id}`}
                  className="flex items-center gap-3 group"
                >
                  <span className="text-xs font-bold text-slate-400 w-4 tabular-nums">
                    {idx + 1}
                  </span>
                  <img
                    src={item.images?.[0] || "/media/iphone-14-pro-1.jpg.webp"}
                    alt={item.name}
                    className="w-11 h-11 rounded-lg object-contain p-1 bg-slate-50 border border-slate-200 shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-slate-800 truncate group-hover:text-rose-600">
                      {item.name}
                    </p>
                    <p className="text-xs text-slate-500 tabular-nums">
                      ₹{Number(item.price).toLocaleString("en-IN")}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Popular Topics */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-3">
              <Flame className="w-4 h-4 text-rose-600" />
              <h3 className="font-display font-bold text-sm text-slate-900">Popular Topics</h3>
            </div>
            <div className="flex flex-wrap gap-2">
              {TOPICS.map((t) => (
                <button
                  key={t.label}
                  type="button"
                  onClick={() => applyTopic(t)}
                  className="px-3 py-1.5 rounded-full bg-white border border-slate-200 hover:border-rose-300 hover:text-rose-600 text-xs font-medium text-slate-700 transition"
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Curated Spotlight */}
          <Link
            to="/products?category=laptops"
            className="group relative rounded-xl overflow-hidden border border-slate-200 block"
          >
            <img
              src="/media/sub-banner4.jpg"
              alt="Tech Deals"
              className="w-full h-36 object-cover group-hover:scale-105 transition-transform duration-300"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-slate-900/20 to-transparent p-4 flex flex-col justify-end">
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-300">
                <Sparkles className="w-3 h-3" /> Curated Pick
              </span>
              <p className="text-sm font-display font-bold text-white">Upgrade Your Workspace</p>
            </div>
          </Link>
        </aside>
      </div>

      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-slate-900/40" onClick={() => setMobileFilterOpen(false)} />
          <div className="relative w-72 bg-white h-full p-5 overflow-y-auto z-10">
            <button
              type="button"
              onClick={() => setMobileFilterOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg hover:bg-slate-100"
            >
              <X className="w-5 h-5" />
            </button>
            <FilterPanel />
          </div>
        </div>
      )}
    </div>
  );
}
