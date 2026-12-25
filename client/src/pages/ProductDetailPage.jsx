import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ChevronRight, Heart, Minus, Plus, ShoppingBag, Star } from "lucide-react";
import toast from "react-hot-toast";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { useStore } from "../context/StoreContext";
import Seo, { SITE_URL, toAbsoluteUrl } from "../components/Seo";

export default function ProductDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { addToCart, toggleWishlist, isInWishlist, settings } = useStore();
  const [product, setProduct] = useState(null);
  const [activeImg, setActiveImg] = useState(0);
  const [zoomStyle, setZoomStyle] = useState({});
  const [selectedSize, setSelectedSize] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [tab, setTab] = useState("description");
  const [reviews, setReviews] = useState([]);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  useEffect(() => {
    Promise.all([api.get(`/products/${id}`), api.get(`/products/${id}/reviews`)])
      .then(([pRes, rRes]) => {
        const prod = pRes.data?.data;
        setProduct(prod);
        setSelectedSize(prod?.sizes?.[0] || "");
        setReviews(rRes.data?.data || []);
      })
      .catch(() => {});
  }, [id]);

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomStyle({ transformOrigin: `${x}% ${y}%`, transform: "scale(1.65)" });
  };

  const handleAddToCart = async () => {
    if (product.sizes?.length > 0 && !selectedSize) {
      toast.error("Please select a size");
      return;
    }
    await addToCart(product._id, selectedSize, quantity);
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post(`/products/${product._id}/reviews`, { rating, comment });
      setReviews((prev) => [data.data.review, ...prev]);
      setProduct((p) => ({ ...p, rating: data.data.rating, numReviews: data.data.numReviews }));
      setComment("");
      toast.success("Review submitted");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to submit review");
    }
  };

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 animate-pulse">
          <div className="lg:col-span-7 aspect-square max-h-[540px] bg-slate-100 rounded-2xl" />
          <div className="lg:col-span-5 space-y-4">
            <div className="h-4 w-28 bg-slate-100 rounded" />
            <div className="h-8 w-3/4 bg-slate-100 rounded" />
            <div className="h-5 w-1/2 bg-slate-100 rounded" />
            <div className="h-10 w-1/3 bg-slate-100 rounded" />
            <div className="h-12 w-full bg-slate-100 rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  const discount =
    product.oldPrice > product.price
      ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)
      : 0;
  const wishlisted = isInWishlist(product._id);
  const siteName = settings?.siteName || "Shopy";
  const productUrl = `${SITE_URL}/product/${product._id}`;
  const productImages = (product.images?.length ? product.images : ["/media/iphone-14-pro-1.jpg.webp"]).map(
    (img) => toAbsoluteUrl(img)
  );
  const cleanDescription = String(product.description || "").replace(/\s+/g, " ").trim();
  const metaDescription = cleanDescription
    ? `${cleanDescription.slice(0, 145)}${cleanDescription.length > 145 ? "..." : ""} Buy online in India for ₹${Number(product.price).toLocaleString("en-IN")}.`
    : `Buy ${product.name} online at ${siteName} for ₹${Number(product.price).toLocaleString("en-IN")}.`;
  const reviewCount = product.numReviews || reviews.length;

  const productSchemas = [
    {
      "@context": "https://schema.org",
      "@type": "Product",
      name: product.name,
      description: cleanDescription || metaDescription,
      image: productImages,
      sku: product.slug || product._id,
      category: product.category?.name || "General",
      brand: {
        "@type": "Brand",
        name: siteName,
      },
      offers: {
        "@type": "Offer",
        url: productUrl,
        priceCurrency: "INR",
        price: Number(product.price),
        availability:
          product.stock > 0
            ? "https://schema.org/InStock"
            : "https://schema.org/OutOfStock",
        itemCondition: "https://schema.org/NewCondition",
        seller: {
          "@type": "Organization",
          name: siteName,
        },
      },
      ...(reviewCount > 0
        ? {
            aggregateRating: {
              "@type": "AggregateRating",
              ratingValue: Number(product.rating || 4.5).toFixed(1),
              reviewCount,
              bestRating: "5",
              worstRating: "1",
            },
          }
        : {}),
      ...(reviews.length > 0
        ? {
            review: reviews.slice(0, 5).map((r) => ({
              "@type": "Review",
              author: {
                "@type": "Person",
                name: r.userName || "Verified Buyer",
              },
              reviewRating: {
                "@type": "Rating",
                ratingValue: r.rating,
                bestRating: "5",
                worstRating: "1",
              },
              reviewBody: r.comment,
            })),
          }
        : {}),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
        { "@type": "ListItem", position: 2, name: "Products", item: `${SITE_URL}/products` },
        ...(product.category?.slug
          ? [
              {
                "@type": "ListItem",
                position: 3,
                name: product.category.name,
                item: `${SITE_URL}/products?category=${encodeURIComponent(product.category.slug)}`,
              },
            ]
          : []),
        {
          "@type": "ListItem",
          position: product.category?.slug ? 4 : 3,
          name: product.name,
          item: productUrl,
        },
      ],
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <Seo
        title={`${product.name} — Buy Online`}
        description={metaDescription}
        canonical={`/product/${product._id}`}
        image={productImages[0]}
        type="product"
        siteName={siteName}
        jsonLd={productSchemas}
      />

      <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
        <Link to="/" className="hover:text-rose-600 transition-colors">Home</Link>
        <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
        <Link to="/products" className="hover:text-rose-600 transition-colors">Products</Link>
        {product.category?.slug && (
          <>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <Link
              to={`/products?category=${encodeURIComponent(product.category.slug)}`}
              className="hover:text-rose-600 transition-colors"
            >
              {product.category.name}
            </Link>
          </>
        )}
        <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
        <span className="text-slate-800 font-medium truncate max-w-[220px] sm:max-w-sm">
          {product.name}
        </span>
      </nav>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Image Gallery (55% ~ 7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div
            onMouseMove={handleMouseMove}
            onMouseLeave={() => setZoomStyle({})}
            className="aspect-square max-h-[540px] w-full bg-slate-50 border border-slate-200 rounded-2xl overflow-hidden cursor-zoom-in"
          >
            <img
              src={product.images?.[activeImg] || "/media/iphone-14-pro-1.jpg.webp"}
              alt={product.name}
              style={zoomStyle}
              className="w-full h-full object-contain transition-transform duration-150"
            />
          </div>

          {product.images?.length > 1 && (
            <div className="flex gap-3 overflow-x-auto">
              {product.images.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveImg(idx)}
                  className={`w-20 h-20 rounded-xl border overflow-hidden bg-slate-50 shrink-0 ${
                    activeImg === idx ? "border-rose-600 ring-2 ring-rose-600/20" : "border-slate-200"
                  }`}
                >
                  <img src={img} alt={`${product.name} view ${idx + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Sticky Info Panel (45% ~ 5 cols) */}
        <div className="lg:col-span-5">
          <div className="sticky top-28 space-y-5">
            <span className="text-xs font-semibold text-rose-600">
              {product.category?.name}
            </span>
            <h1 className="text-2xl sm:text-3xl font-display font-bold text-slate-900">
              {product.name}
            </h1>

            <div className="flex items-center gap-3 text-sm">
              <span className="flex items-center gap-1 font-semibold text-slate-800">
                <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
                {Number(product.rating || 4.5).toFixed(1)}
              </span>
              <span className="text-slate-400">|</span>
              <span className="text-slate-500">
                {(product.numReviews || reviews.length) === 1
                  ? "1 review"
                  : `${product.numReviews || reviews.length} reviews`}
              </span>
              <span
                className={`ml-auto px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                  product.stock > 0
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-red-50 text-red-700"
                }`}
              >
                {product.stock > 0 ? `In Stock (${product.stock})` : "Out of Stock"}
              </span>
            </div>

            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-display font-extrabold text-slate-900 tabular-nums">
                ₹{Number(product.price).toLocaleString("en-IN")}
              </span>
              {product.oldPrice > product.price && (
                <>
                  <span className="text-lg text-slate-400 line-through tabular-nums">
                    ₹{Number(product.oldPrice).toLocaleString("en-IN")}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-rose-50 text-rose-600 text-xs font-bold">
                    {discount}% OFF
                  </span>
                </>
              )}
            </div>

            {product.sizes?.length > 0 && (
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                  Select Size / Variant
                </label>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setSelectedSize(sz)}
                      className={`px-4 py-2 rounded-lg border text-sm font-semibold transition ${
                        selectedSize === sz
                          ? "border-rose-600 bg-rose-50 text-rose-600"
                          : "border-slate-200 text-slate-700 hover:border-slate-300"
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="flex items-center gap-4">
              <div className="flex items-center border border-slate-200 rounded-lg">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="p-2.5 text-slate-600 hover:bg-slate-50"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-4 text-sm font-semibold tabular-nums">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  className="p-2.5 text-slate-600 hover:bg-slate-50"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleAddToCart}
                disabled={product.stock <= 0}
                className="flex-1 py-3 px-5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold text-sm flex items-center justify-center gap-2 transition disabled:opacity-50"
              >
                <ShoppingBag className="w-4 h-4" />
                Add to Cart
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product._id)}
                className={`p-3 rounded-xl border transition ${
                  wishlisted
                    ? "border-rose-600 bg-rose-50 text-rose-600"
                    : "border-slate-200 text-slate-700 hover:border-slate-300"
                }`}
              >
                <Heart className={`w-5 h-5 ${wishlisted ? "fill-rose-600" : ""}`} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Tabs: Description | Reviews */}
      <div className="mt-14 border-t border-slate-200 pt-8">
        <div className="flex gap-6 border-b border-slate-200">
          <button
            type="button"
            onClick={() => setTab("description")}
            className={`pb-3 text-sm font-semibold border-b-2 transition ${
              tab === "description" ? "border-rose-600 text-rose-600" : "border-transparent text-slate-500"
            }`}
          >
            Description
          </button>
          <button
            type="button"
            onClick={() => setTab("reviews")}
            className={`pb-3 text-sm font-semibold border-b-2 transition ${
              tab === "reviews" ? "border-rose-600 text-rose-600" : "border-transparent text-slate-500"
            }`}
          >
            Customer Reviews ({reviews.length})
          </button>
        </div>

        {tab === "description" ? (
          <p className="mt-6 text-sm text-slate-600 leading-relaxed max-w-3xl">{product.description}</p>
        ) : (
          <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 space-y-4">
              {reviews.length === 0 ? (
                <p className="text-sm text-slate-500">No reviews yet. Be the first to review!</p>
              ) : (
                reviews.map((r) => (
                  <div key={r._id} className="p-4 rounded-xl border border-slate-200 bg-slate-50">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-sm text-slate-900">{r.userName}</span>
                      <span className="flex items-center gap-1 text-xs font-semibold text-amber-600">
                        <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" /> {r.rating}
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-slate-600">{r.comment}</p>
                  </div>
                ))
              )}
            </div>

            <div className="lg:col-span-5">
              {user ? (
                <form onSubmit={handleReviewSubmit} className="p-5 rounded-xl border border-slate-200 space-y-4">
                  <h3 className="font-display font-bold text-slate-900">Write a Review</h3>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Rating</label>
                    <select
                      value={rating}
                      onChange={(e) => setRating(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
                    >
                      {[5, 4, 3, 2, 1].map((n) => (
                        <option key={n} value={n}>{n} Stars</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Comment</label>
                    <textarea
                      required
                      rows={3}
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="Share your experience..."
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-lg bg-slate-900 hover:bg-rose-600 text-white text-sm font-semibold transition"
                  >
                    Submit Review
                  </button>
                </form>
              ) : (
                <div className="p-5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-600">
                  Please sign in to submit a review.
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
