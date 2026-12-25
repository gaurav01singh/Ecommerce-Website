import express from "express";
import Product from "../models/Product.js";
import Category from "../models/Category.js";
import Blog from "../models/Blog.js";
import SiteSettings from "../models/SiteSettings.js";
import { cacheGet, cacheSet } from "../utils/cache.js";

const router = express.Router();

const getSiteUrl = () =>
  (process.env.CLIENT_URL || "https://shopyshop-theta.vercel.app").replace(/\/+$/, "");

const escapeXml = (str = "") =>
  String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");

const cleanText = (str = "", maxLen = 220) =>
  String(str).replace(/\s+/g, " ").trim().slice(0, maxLen);

const toAbsoluteUrl = (siteUrl, pathOrUrl = "") => {
  if (!pathOrUrl) return "";
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  return `${siteUrl}${pathOrUrl.startsWith("/") ? "" : "/"}${pathOrUrl}`;
};

const formatDate = (date) => {
  const d = date ? new Date(date) : new Date();
  return Number.isNaN(d.getTime()) ? new Date().toISOString().split("T")[0] : d.toISOString().split("T")[0];
};

router.get("/sitemap.xml", async (_req, res) => {
  try {
    const cached = cacheGet("seo:sitemap");
    if (cached) {
      res.set("Content-Type", "application/xml; charset=utf-8");
      res.set("Cache-Control", "public, max-age=3600, s-maxage=3600");
      return res.send(cached);
    }

    const siteUrl = getSiteUrl();
    const [categories, products] = await Promise.all([
      Category.find({}, "slug updatedAt").lean(),
      Product.find({}, "_id name images updatedAt").lean(),
    ]);

    const today = formatDate(new Date());
    const urls = [
      {
        loc: `${siteUrl}/`,
        lastmod: today,
        changefreq: "daily",
        priority: "1.0",
      },
      {
        loc: `${siteUrl}/products`,
        lastmod: today,
        changefreq: "daily",
        priority: "0.9",
      },
    ];

    for (const cat of categories) {
      if (!cat.slug) continue;
      urls.push({
        loc: `${siteUrl}/products?category=${encodeURIComponent(cat.slug)}`,
        lastmod: formatDate(cat.updatedAt),
        changefreq: "weekly",
        priority: "0.8",
      });
    }

    for (const product of products) {
      const imageUrl = toAbsoluteUrl(siteUrl, product.images?.[0]);
      urls.push({
        loc: `${siteUrl}/product/${product._id}`,
        lastmod: formatDate(product.updatedAt),
        changefreq: "weekly",
        priority: "0.8",
        image: imageUrl ? { loc: imageUrl, title: product.name } : null,
      });
    }

    const body = urls
      .map((u) => {
        const imageTag = u.image
          ? `\n    <image:image>\n      <image:loc>${escapeXml(u.image.loc)}</image:loc>\n      <image:title>${escapeXml(u.image.title)}</image:title>\n    </image:image>`
          : "";
        return `  <url>\n    <loc>${escapeXml(u.loc)}</loc>\n    <lastmod>${u.lastmod}</lastmod>\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>${imageTag}\n  </url>`;
      })
      .join("\n");

    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"\n        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${body}\n</urlset>\n`;

    cacheSet("seo:sitemap", xml, 5 * 60_000);
    res.set("Content-Type", "application/xml; charset=utf-8");
    res.set("Cache-Control", "public, max-age=3600, s-maxage=3600");
    return res.send(xml);
  } catch (error) {
    console.error("Sitemap error:", error);
    return res.status(500).type("text/plain").send("Failed to generate sitemap");
  }
});

router.get("/llms.txt", async (_req, res) => {
  try {
    const cached = cacheGet("seo:llms");
    if (cached) {
      res.set("Content-Type", "text/plain; charset=utf-8");
      res.set("Cache-Control", "public, max-age=3600, s-maxage=3600");
      return res.send(cached);
    }

    const siteUrl = getSiteUrl();
    const [settings, categories, popularProducts, blogs] = await Promise.all([
      SiteSettings.findOne().lean(),
      Category.find({}, "name slug").sort({ name: 1 }).lean(),
      Product.find({ isPopular: true })
        .populate("category", "name")
        .sort({ rating: -1 })
        .limit(12)
        .lean(),
      Blog.find({}, "title excerpt").sort({ createdAt: -1 }).limit(6).lean(),
    ]);

    const siteName = settings?.siteName || "Shopy";
    const lines = [
      `# ${siteName}`,
      "",
      `> ${siteName} is a modern Indian e-commerce storefront offering curated electronics, smartphones, laptops, fashion, watches, beauty, and home essentials with prices in INR (₹). Checkout supports Razorpay, PayPal, and Cash on Delivery (COD).`,
      "",
      "## Store Overview",
      `- Website: ${siteUrl}`,
      `- Full Product Catalog (Markdown): ${siteUrl}/llms-full.txt`,
      `- XML Sitemap: ${siteUrl}/sitemap.xml`,
      "- Currency: INR (₹)",
      "- Region / Locale: India (en-IN)",
      "- Payment Methods: Razorpay, PayPal, Cash on Delivery (COD)",
      "- Account Security: Email OTP verification and Google Sign-In",
      "",
      "## Primary Pages",
      `- [Home](${siteUrl}/): Featured offers, shop by category, popular products, journal, and store FAQs.`,
      `- [All Products](${siteUrl}/products): Browse and filter the full catalog by category, price, and customer rating.`,
      "",
      "## Categories",
      ...categories.map(
        (c) => `- [${cleanText(c.name, 80)}](${siteUrl}/products?category=${encodeURIComponent(c.slug)})`
      ),
      "",
      "## Popular Products",
      ...popularProducts.map((p) => {
        const stockText = p.stock > 0 ? "In stock" : "Out of stock";
        const ratingText = p.numReviews > 0 ? `, rated ${Number(p.rating).toFixed(1)}/5 (${p.numReviews} reviews)` : "";
        return `- [${cleanText(p.name, 100)}](${siteUrl}/product/${p._id}): ₹${Number(p.price).toLocaleString("en-IN")} (${stockText}${ratingText}) — ${cleanText(p.description, 140)}`;
      }),
    ];

    if (blogs.length > 0) {
      lines.push("", "## Journal Highlights");
      for (const b of blogs) {
        lines.push(`- **${cleanText(b.title, 100)}**: ${cleanText(b.excerpt, 160)}`);
      }
    }

    lines.push(
      "",
      "## Frequently Asked Questions",
      "- **What payment methods are accepted?** Customers can pay using Razorpay, PayPal, or Cash on Delivery (COD).",
      "- **What currency are prices listed in?** All product prices are listed in Indian Rupees (INR, ₹).",
      "- **How do I track my orders?** Signed-in customers can view real-time order status (Pending, Confirmed, Shipped, Delivered) in My Orders.",
      "- **How do I create an account?** Register with email and verify your one-time password (OTP), or sign in with Google.",
      ""
    );

    const txt = lines.join("\n");
    cacheSet("seo:llms", txt, 5 * 60_000);
    res.set("Content-Type", "text/plain; charset=utf-8");
    res.set("Cache-Control", "public, max-age=3600, s-maxage=3600");
    return res.send(txt);
  } catch (error) {
    console.error("llms.txt error:", error);
    return res.status(500).type("text/plain").send("Failed to generate llms.txt");
  }
});

router.get("/llms-full.txt", async (_req, res) => {
  try {
    const cached = cacheGet("seo:llms-full");
    if (cached) {
      res.set("Content-Type", "text/plain; charset=utf-8");
      res.set("Cache-Control", "public, max-age=3600, s-maxage=3600");
      return res.send(cached);
    }

    const siteUrl = getSiteUrl();
    const [settings, products, blogs] = await Promise.all([
      SiteSettings.findOne().lean(),
      Product.find()
        .populate("category", "name slug")
        .sort({ isPopular: -1, rating: -1 })
        .lean(),
      Blog.find({}, "title excerpt content createdAt").sort({ createdAt: -1 }).lean(),
    ]);

    const siteName = settings?.siteName || "Shopy";
    const lines = [
      `# ${siteName} — Complete Store Catalog`,
      "",
      `> Machine-readable catalog of ${products.length} products available on ${siteName} (${siteUrl}). All prices are in Indian Rupees (INR, ₹).`,
      "",
      "## Catalog",
      "",
    ];

    for (const p of products) {
      const discount =
        p.oldPrice > p.price ? ` (MRP ₹${Number(p.oldPrice).toLocaleString("en-IN")})` : "";
      const availability = p.stock > 0 ? `In stock (${p.stock})` : "Out of stock";
      const sizes = p.sizes?.length ? ` | Variants: ${p.sizes.join(", ")}` : "";
      const rating =
        p.numReviews > 0 ? ` | Rating: ${Number(p.rating).toFixed(1)}/5 (${p.numReviews} reviews)` : "";
      lines.push(
        `### ${cleanText(p.name, 120)}`,
        `- URL: ${siteUrl}/product/${p._id}`,
        `- Category: ${cleanText(p.category?.name || "General", 80)}`,
        `- Price: ₹${Number(p.price).toLocaleString("en-IN")}${discount}`,
        `- Availability: ${availability}${sizes}${rating}`,
        `- Description: ${cleanText(p.description, 360)}`,
        ""
      );
    }

    if (blogs.length > 0) {
      lines.push("## Journal Articles", "");
      for (const b of blogs) {
        lines.push(
          `### ${cleanText(b.title, 120)}`,
          `- Published: ${formatDate(b.createdAt)}`,
          `- Summary: ${cleanText(b.excerpt || b.content, 360)}`,
          ""
        );
      }
    }

    const txt = lines.join("\n");
    cacheSet("seo:llms-full", txt, 5 * 60_000);
    res.set("Content-Type", "text/plain; charset=utf-8");
    res.set("Cache-Control", "public, max-age=3600, s-maxage=3600");
    return res.send(txt);
  } catch (error) {
    console.error("llms-full.txt error:", error);
    return res.status(500).type("text/plain").send("Failed to generate llms-full.txt");
  }
});

export default router;
