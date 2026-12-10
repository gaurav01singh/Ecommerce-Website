import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import bcrypt from "bcrypt";
import { connectDB } from "./config/db.js";
import User from "./models/User.js";
import Category from "./models/Category.js";
import Product from "./models/Product.js";
import Review from "./models/Review.js";
import Order from "./models/Order.js";
import HomeSlide from "./models/HomeSlide.js";
import Banner from "./models/Banner.js";
import Blog from "./models/Blog.js";
import SiteSettings from "./models/SiteSettings.js";

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CATALOG_PATH = path.resolve(__dirname, "../resources/catalog.json");

const toMediaUrl = (relPath) => {
  if (!relPath) return "";
  return "/" + relPath.replace(/^resources\/Media\//, "media/");
};

async function seed() {
  await connectDB();

  const catalog = JSON.parse(fs.readFileSync(CATALOG_PATH, "utf-8"));

  console.log("Clearing existing Store* collections...");
  await Promise.all([
    User.deleteMany({}),
    Category.deleteMany({}),
    Product.deleteMany({}),
    Review.deleteMany({}),
    Order.deleteMany({}),
    HomeSlide.deleteMany({}),
    Banner.deleteMany({}),
    Blog.deleteMany({}),
    SiteSettings.deleteMany({}),
  ]);

  const adminHash = await bcrypt.hash("Admin@123", 10);
  const userHash = await bcrypt.hash("User@123", 10);

  const [adminUser, demoUser] = await User.insertMany([
    {
      name: "Admin User",
      email: "admin@shopy.com",
      passwordHash: adminHash,
      role: "admin",
      isVerified: true,
      addresses: [
        {
          label: "Office",
          fullName: "Admin User",
          phone: "9876543210",
          street: "100 Commerce Tower, MG Road",
          landmark: "Near Metro Station",
          city: "Bengaluru",
          state: "Karnataka",
          pincode: "560001",
          isDefault: true,
        },
      ],
    },
    {
      name: "Demo Customer",
      email: "user@shopy.com",
      passwordHash: userHash,
      role: "user",
      isVerified: true,
      addresses: [
        {
          label: "Home",
          fullName: "Demo Customer",
          phone: "9123456789",
          street: "42 Rose Garden Lane",
          landmark: "Opposite City Park",
          city: "Mumbai",
          state: "Maharashtra",
          pincode: "400001",
          isDefault: true,
        },
      ],
    },
  ]);

  await SiteSettings.create({
    siteName: catalog.settings?.siteName || "Shopy",
    logoUrl: toMediaUrl(catalog.settings?.logo) || "/media/vendor-logo-1.webp",
  });

  await HomeSlide.insertMany(
    (catalog.slides || []).map((s, idx) => ({
      image: toMediaUrl(s.image),
      title: s.title,
      link: s.link || "/products",
      order: idx + 1,
    }))
  );

  const bannerDocs = [
    ...(catalog.banners?.primary || []).map((b) => ({
      image: toMediaUrl(b.image),
      title: b.title,
      link: b.link || "/products",
      section: "primary",
    })),
    ...(catalog.banners?.secondary || []).map((b) => ({
      image: toMediaUrl(b.image),
      title: b.title,
      link: b.link || "/products",
      section: "secondary",
    })),
  ];
  await Banner.insertMany(bannerDocs);

  await Blog.insertMany(
    (catalog.blogs || []).map((b) => ({
      title: b.title,
      slug: b.slug,
      image: toMediaUrl(b.image),
      excerpt: b.excerpt,
      content: `${b.excerpt}\n\nExplore our curated selection across electronics, fashion, home essentials, and lifestyle accessories. Every product is quality-checked and backed by reliable delivery.`,
    }))
  );

  const createdCategories = await Category.insertMany(
    (catalog.categories || []).map((c) => ({
      name: c.name,
      slug: c.slug,
      image: toMediaUrl(c.image),
    }))
  );

  const catBySlug = new Map(createdCategories.map((c) => [c.slug, c._id]));

  const seenSlugs = new Set();
  const productDocs = [];
  for (const p of catalog.products || []) {
    const categoryId = catBySlug.get(p.category);
    if (!categoryId) continue;
    let slug = p.slug;
    if (seenSlugs.has(slug)) {
      slug = `${p.slug}-${p.category}`;
    }
    seenSlugs.add(slug);
    productDocs.push({
      name: p.title,
      slug,
      description: p.description,
      category: categoryId,
      price: Math.round(p.price * 80), // INR-friendly pricing
      oldPrice: Math.round((p.oldPrice || p.price * 1.15) * 80),
      stock: p.stock ?? 20,
      sizes: p.sizes || [],
      images: (p.images || []).map(toMediaUrl),
      rating: p.rating ?? 4.5,
      numReviews: 1,
      isPopular: Boolean(p.isPopular),
    });
  }

  const createdProducts = await Product.insertMany(productDocs);

  // Seed sample reviews on first 10 products
  const reviewDocs = createdProducts.slice(0, 10).map((prod) => ({
    product: prod._id,
    user: demoUser._id,
    userName: demoUser.name,
    rating: Math.max(4, Math.min(5, Math.round(prod.rating || 5))),
    comment: `Great quality ${prod.name}! Fast delivery and matches the description.`,
  }));
  await Review.insertMany(reviewDocs);

  // Seed sample orders across months for Admin Analytics charts
  const now = new Date();
  const sampleOrders = [0, 1, 2, 3].map((monthsAgo, i) => {
    const prod = createdProducts[i] || createdProducts[0];
    const createdAt = new Date(now.getFullYear(), now.getMonth() - monthsAgo, 10 + i);
    return {
      user: demoUser._id,
      items: [
        {
          product: prod._id,
          name: prod.name,
          image: prod.images?.[0] || "",
          price: prod.price,
          size: prod.sizes?.[0] || "",
          quantity: i + 1,
        },
      ],
      shippingAddress: demoUser.addresses[0],
      paymentMethod: i % 2 === 0 ? "RAZORPAY" : "COD",
      paymentStatus: i % 2 === 0 ? "PAID" : "COD_PENDING",
      paymentId: i % 2 === 0 ? `pay_demo_${1000 + i}` : "",
      totalAmount: prod.price * (i + 1),
      orderStatus: i === 0 ? "Pending" : i === 1 ? "Confirmed" : "Delivered",
      createdAt,
      updatedAt: createdAt,
    };
  });
  await Order.insertMany(sampleOrders);

  console.log(
    `Seeded: ${createdCategories.length} categories, ${createdProducts.length} products, ${bannerDocs.length} banners, ${sampleOrders.length} orders.`
  );
  console.log("Demo accounts -> Admin: admin@shopy.com / Admin@123 | User: user@shopy.com / User@123");
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
