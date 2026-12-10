import fs from "fs";
import path from "path";

const MEDIA_DIR = path.resolve("resources/Media");
const CATEGORIES_DIR = path.join(MEDIA_DIR, "Categories");
const PRODUCTS_DIR = path.join(MEDIA_DIR, "Products");
const CATALOG_PATH = path.resolve("resources/catalog.json");

// Map DummyJSON categories to local category images when available
const LOCAL_CATEGORY_IMAGES = {
  electronics: "resources/Media/Categories/homev3-electronics.webp",
  smartphones: "resources/Media/Categories/homev9-cellphones.webp",
  laptops: "resources/Media/Categories/homev9-laptops.webp",
  tablets: "resources/Media/Categories/homev9-ipadtablets.webp",
  "mobile-accessories": "resources/Media/Categories/homev9-accessories.webp",
  beauty: "resources/Media/Categories/homev3-beauty.webp",
  "skin-care": "resources/Media/Categories/homev3-beauty.webp",
  fragrances: "resources/Media/Categories/homev3-beauty.webp",
  "home-decoration": "resources/Media/Categories/homev3-homegarden.webp",
  furniture: "resources/Media/Categories/homev2-homegarden.webp",
  "kitchen-accessories": "resources/Media/Categories/homev4-25-off-small-Appliances.webp",
  "sports-accessories": "resources/Media/Categories/homev3-sports.webp",
  "womens-jewellery": "resources/Media/Categories/homev3-jewelry.webp",
  "womens-dresses": "resources/Media/Categories/homev3-fashion.webp",
  tops: "resources/Media/Categories/homev2-fashion.webp",
  "womens-shoes": "resources/Media/Categories/homev4-Up-to-10-off-shoes.webp",
  "mens-shoes": "resources/Media/Categories/homev4-Up-to-10-off-shoes.webp",
  "mens-watches": "resources/Media/Categories/homev9-wearabletech.webp",
  "womens-watches": "resources/Media/Categories/homev9-wearabletech.webp",
};

// Local product images for featured/local-first items
const LOCAL_FEATURED_PRODUCTS = [
  {
    title: "iPhone 14 Pro",
    slug: "iphone-14-pro",
    category: "smartphones",
    price: 999,
    oldPrice: 1099,
    stock: 25,
    rating: 4.8,
    isPopular: true,
    description:
      "Apple iPhone 14 Pro with Dynamic Island, 48MP Main camera, and A16 Bionic chip.",
    sizes: ["128GB", "256GB", "512GB"],
    images: [
      "resources/Media/iphone-14-pro-1.jpg.webp",
      "resources/Media/iphone-14-pro-2.jpg.webp",
      "resources/Media/iphone-14-pro-3.jpg.webp",
      "resources/Media/iphone-14-pro-4.jpg.webp",
    ],
  },
];

async function downloadFile(url, destPath) {
  if (fs.existsSync(destPath)) return true;
  try {
    const res = await fetch(url);
    if (!res.ok) return false;
    const buf = Buffer.from(await res.arrayBuffer());
    fs.mkdirSync(path.dirname(destPath), { recursive: true });
    fs.writeFileSync(destPath, buf);
    return true;
  } catch {
    return false;
  }
}

async function main() {
  console.log("Fetching products from https://dummyjson.com/products?limit=0 ...");
  const res = await fetch("https://dummyjson.com/products?limit=0");
  const json = await res.json();
  const allProducts = json.products || [];

  // Select up to 4 products per category to keep downloads fast & balanced
  const byCategory = new Map();
  for (const p of allProducts) {
    if (!byCategory.has(p.category)) byCategory.set(p.category, []);
    if (byCategory.get(p.category).length < 4) {
      byCategory.get(p.category).push(p);
    }
  }

  const categoriesCatalog = [];
  const productsCatalog = [...LOCAL_FEATURED_PRODUCTS];
  let downloadedCount = 0;

  for (const [catSlug, items] of byCategory.entries()) {
    const catDir = path.join(PRODUCTS_DIR, catSlug);
    fs.mkdirSync(catDir, { recursive: true });

    let categoryImage = LOCAL_CATEGORY_IMAGES[catSlug] || null;

    for (const item of items) {
      const safeSlug = item.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
      const imgPaths = [];

      const urls = item.images?.length ? item.images.slice(0, 3) : [item.thumbnail];
      for (let i = 0; i < urls.length; i++) {
        const ext = path.extname(new URL(urls[i]).pathname) || ".webp";
        const fileName = `${safeSlug}-${i + 1}${ext}`;
        const relPath = `resources/Media/Products/${catSlug}/${fileName}`;
        const ok = await downloadFile(urls[i], path.resolve(relPath));
        if (ok) {
          imgPaths.push(relPath);
          downloadedCount++;
        }
      }

      // If no local category image existed, use the first downloaded product thumbnail as category cover
      if (!categoryImage && imgPaths.length > 0) {
        const catExt = path.extname(imgPaths[0]) || ".webp";
        const catDest = `resources/Media/Categories/${catSlug}${catExt}`;
        fs.copyFileSync(path.resolve(imgPaths[0]), path.resolve(catDest));
        categoryImage = catDest;
      }

      const discount = item.discountPercentage || 10;
      const oldPrice = Math.round(item.price / (1 - discount / 100));

      productsCatalog.push({
        title: item.title,
        slug: safeSlug,
        category: catSlug,
        price: item.price,
        oldPrice,
        stock: item.stock ?? 20,
        rating: item.rating ?? 4.5,
        isPopular: (item.rating ?? 0) >= 4.3,
        description: item.description,
        sizes: ["mens-shirts", "tops", "womens-dresses"].includes(catSlug)
          ? ["S", "M", "L", "XL"]
          : ["mens-shoes", "womens-shoes"].includes(catSlug)
          ? ["7", "8", "9", "10"]
          : [],
        images: imgPaths,
      });
    }

    categoriesCatalog.push({
      name: catSlug
        .split("-")
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(" "),
      slug: catSlug,
      image: categoryImage,
      source: LOCAL_CATEGORY_IMAGES[catSlug] ? "local" : "dummyjson",
    });
  }

  const catalog = {
    generatedAt: new Date().toISOString(),
    settings: {
      siteName: "Shopy",
      logo: "resources/Media/vendor-logo-1.webp",
      favicon: "resources/Media/Favicon.png",
    },
    slides: [
      {
        title: "New Season Tech & Lifestyle",
        image: "resources/Media/homev9-slider01.webp",
        link: "/products?category=smartphones",
      },
      {
        title: "Trending Collections 2026",
        image: "resources/Media/homev3-slider1.webp",
        link: "/products",
      },
      {
        title: "Mega Deals & Flash Offers",
        image: "resources/Media/Main-banner1.jpg",
        link: "/products",
      },
      {
        title: "Upgrade Your Everyday",
        image: "resources/Media/hero_banner_bg.jpg",
        link: "/products?category=laptops",
      },
    ],
    banners: {
      primary: [
        { title: "Featured Collection", image: "resources/Media/sub-banner1.jpg", link: "/products" },
        { title: "Best Sellers", image: "resources/Media/sub-banner2.jpg", link: "/products" },
      ],
      secondary: [
        { title: "New Arrivals", image: "resources/Media/sub-banner03.jpg", link: "/products" },
        { title: "Tech Deals", image: "resources/Media/sub-banner4.jpg", link: "/products?category=laptops" },
        { title: "Lifestyle Picks", image: "resources/Media/sub-banner5.jpg", link: "/products?category=home-decoration" },
      ],
    },
    blogs: [
      {
        title: "How to Choose the Right Flagship Smartphone in 2026",
        slug: "choose-right-flagship-smartphone-2026",
        image: "resources/Media/pic-2-1.jpg",
        excerpt: "A practical buying guide comparing camera sensors, battery life, and display tech.",
      },
      {
        title: "Minimalist Home & Workspace Setup Essentials",
        slug: "minimalist-home-workspace-setup",
        image: "resources/Media/pic-4-1.jpg",
        excerpt: "Curated decor, lighting, and ergonomic accessories for a cleaner daily routine.",
      },
      {
        title: "Inside Our Quality & Sourcing Standards",
        slug: "inside-our-quality-sourcing-standards",
        image: "resources/Media/w-about-us1-img-1-opt.jpg",
        excerpt: "How we vet brands, test durability, and ensure fast, reliable delivery.",
      },
    ],
    categories: categoriesCatalog,
    products: productsCatalog,
  };

  fs.writeFileSync(CATALOG_PATH, JSON.stringify(catalog, null, 2));
  console.log(
    `Done! Categories: ${categoriesCatalog.length}, Products: ${productsCatalog.length}, Images downloaded: ${downloadedCount}`
  );
  console.log(`Catalog saved to ${CATALOG_PATH}`);
}

main();
