import { useEffect } from "react";

export const SITE_URL = (
  import.meta.env.VITE_SITE_URL || "https://shopyshop-theta.vercel.app"
).replace(/\/+$/, "");

export const toAbsoluteUrl = (pathOrUrl = "") => {
  if (!pathOrUrl) return `${SITE_URL}/media/vendor-logo-1.webp`;
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  return `${SITE_URL}${pathOrUrl.startsWith("/") ? "" : "/"}${pathOrUrl}`;
};

const upsertMeta = (attr, key, content) => {
  if (content == null || content === "") return;
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
};

const upsertLink = (rel, href) => {
  if (!href) return;
  let el = document.head.querySelector(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement("link");
    el.setAttribute("rel", rel);
    document.head.appendChild(el);
  }
  el.setAttribute("href", href);
};

/**
 * Zero-dependency React 19 SEO & GEO head manager.
 * Updates document title, meta tags, canonical URL, Open Graph, Twitter Cards,
 * and route-specific JSON-LD structured data.
 */
export default function Seo({
  title,
  description = "Shop curated electronics, smartphones, laptops, fashion, watches, beauty, and home essentials at Shopy. Fast delivery across India with Razorpay, PayPal & COD.",
  canonical,
  image,
  type = "website",
  siteName = "Shopy",
  noIndex = false,
  jsonLd = null,
}) {
  const fullTitle = title ? `${title} | ${siteName}` : `${siteName} — Modern E-Commerce Store`;
  const resolvedCanonical = canonical
    ? /^https?:\/\//i.test(canonical)
      ? canonical
      : `${SITE_URL}${canonical.startsWith("/") ? "" : "/"}${canonical}`
    : `${SITE_URL}${typeof window !== "undefined" ? window.location.pathname : "/"}`;
  const resolvedImage = toAbsoluteUrl(image);
  const robotsValue = noIndex
    ? "noindex, nofollow"
    : "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1";
  const serializedLd = jsonLd ? JSON.stringify(jsonLd) : "";

  useEffect(() => {
    document.title = fullTitle;

    upsertMeta("name", "description", description);
    upsertMeta("name", "robots", robotsValue);
    upsertLink("canonical", resolvedCanonical);

    upsertMeta("property", "og:type", type);
    upsertMeta("property", "og:site_name", siteName);
    upsertMeta("property", "og:title", fullTitle);
    upsertMeta("property", "og:description", description);
    upsertMeta("property", "og:url", resolvedCanonical);
    upsertMeta("property", "og:image", resolvedImage);
    upsertMeta("property", "og:locale", "en_IN");

    upsertMeta("name", "twitter:card", "summary_large_image");
    upsertMeta("name", "twitter:title", fullTitle);
    upsertMeta("name", "twitter:description", description);
    upsertMeta("name", "twitter:image", resolvedImage);

    document.head
      .querySelectorAll('script[data-seo-ld="true"]')
      .forEach((node) => node.remove());

    if (serializedLd) {
      const parsed = JSON.parse(serializedLd);
      const schemas = Array.isArray(parsed) ? parsed : [parsed];
      for (const schema of schemas) {
        if (!schema) continue;
        const script = document.createElement("script");
        script.type = "application/ld+json";
        script.setAttribute("data-seo-ld", "true");
        script.textContent = JSON.stringify(schema);
        document.head.appendChild(script);
      }
    }

    return () => {
      document.head
        .querySelectorAll('script[data-seo-ld="true"]')
        .forEach((node) => node.remove());
    };
  }, [fullTitle, description, robotsValue, resolvedCanonical, type, siteName, resolvedImage, serializedLd]);

  return null;
}
