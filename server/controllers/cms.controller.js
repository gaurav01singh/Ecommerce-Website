import slugify from "slugify";
import HomeSlide from "../models/HomeSlide.js";
import Banner from "../models/Banner.js";
import Blog from "../models/Blog.js";
import SiteSettings from "../models/SiteSettings.js";
import User from "../models/User.js";
import Order from "../models/Order.js";
import Product from "../models/Product.js";
import Category from "../models/Category.js";
import { uploadImage } from "../utils/cloudinary.js";
import { sendError, sendSuccess } from "../utils/response.js";

// Slides
export const getSlides = async (_req, res) => {
  try {
    const slides = await HomeSlide.find().sort({ order: 1, createdAt: -1 });
    return sendSuccess(res, 200, "Slides fetched", slides);
  } catch (error) {
    return sendError(res, 500, error.message);
  }
};

export const createSlide = async (req, res) => {
  try {
    const { title = "", link = "/products", order = 0, imageUrl } = req.body;
    const image = req.file ? await uploadImage(req.file, "shopy/slides") : imageUrl;
    if (!image) return sendError(res, 400, "Slide image is required");

    const slide = await HomeSlide.create({ image, title, link, order: Number(order) });
    return sendSuccess(res, 201, "Slide created", slide);
  } catch (error) {
    return sendError(res, 500, error.message);
  }
};

export const deleteSlide = async (req, res) => {
  try {
    const deleted = await HomeSlide.findByIdAndDelete(req.params.id);
    if (!deleted) return sendError(res, 404, "Slide not found");
    return sendSuccess(res, 200, "Slide deleted", deleted);
  } catch (error) {
    return sendError(res, 500, error.message);
  }
};

// Banners
export const getBanners = async (_req, res) => {
  try {
    const banners = await Banner.find().sort({ createdAt: -1 });
    return sendSuccess(res, 200, "Banners fetched", banners);
  } catch (error) {
    return sendError(res, 500, error.message);
  }
};

export const createBanner = async (req, res) => {
  try {
    const { title = "", link = "/products", section = "primary", imageUrl } = req.body;
    const image = req.file ? await uploadImage(req.file, "shopy/banners") : imageUrl;
    if (!image) return sendError(res, 400, "Banner image is required");

    const banner = await Banner.create({ image, title, link, section });
    return sendSuccess(res, 201, "Banner created", banner);
  } catch (error) {
    return sendError(res, 500, error.message);
  }
};

export const deleteBanner = async (req, res) => {
  try {
    const deleted = await Banner.findByIdAndDelete(req.params.id);
    if (!deleted) return sendError(res, 404, "Banner not found");
    return sendSuccess(res, 200, "Banner deleted", deleted);
  } catch (error) {
    return sendError(res, 500, error.message);
  }
};

// Blogs
export const getBlogs = async (_req, res) => {
  try {
    const blogs = await Blog.find().sort({ createdAt: -1 });
    return sendSuccess(res, 200, "Blogs fetched", blogs);
  } catch (error) {
    return sendError(res, 500, error.message);
  }
};

export const createBlog = async (req, res) => {
  try {
    const { title, excerpt = "", content, imageUrl } = req.body;
    if (!title || !content) return sendError(res, 400, "Title and content are required");
    const image = req.file ? await uploadImage(req.file, "shopy/blogs") : imageUrl;
    if (!image) return sendError(res, 400, "Blog image is required");

    const slug = `${slugify(title, { lower: true, strict: true })}-${Date.now()}`;
    const blog = await Blog.create({ title, slug, image, excerpt, content });
    return sendSuccess(res, 201, "Blog created", blog);
  } catch (error) {
    return sendError(res, 500, error.message);
  }
};

export const updateBlog = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) return sendError(res, 404, "Blog not found");

    const { title, excerpt, content, imageUrl } = req.body;
    if (title) blog.title = title;
    if (excerpt !== undefined) blog.excerpt = excerpt;
    if (content !== undefined) blog.content = content;
    if (req.file) blog.image = await uploadImage(req.file, "shopy/blogs");
    else if (imageUrl) blog.image = imageUrl;

    await blog.save();
    return sendSuccess(res, 200, "Blog updated", blog);
  } catch (error) {
    return sendError(res, 500, error.message);
  }
};

export const deleteBlog = async (req, res) => {
  try {
    const deleted = await Blog.findByIdAndDelete(req.params.id);
    if (!deleted) return sendError(res, 404, "Blog not found");
    return sendSuccess(res, 200, "Blog deleted", deleted);
  } catch (error) {
    return sendError(res, 500, error.message);
  }
};

// Logo / Site Settings
export const getSiteSettings = async (_req, res) => {
  try {
    let settings = await SiteSettings.findOne();
    if (!settings) settings = await SiteSettings.create({});
    return sendSuccess(res, 200, "Settings fetched", settings);
  } catch (error) {
    return sendError(res, 500, error.message);
  }
};

export const updateSiteSettings = async (req, res) => {
  try {
    let settings = await SiteSettings.findOne();
    if (!settings) settings = await SiteSettings.create({});

    const { siteName, logoUrl } = req.body;
    if (siteName) settings.siteName = siteName;
    if (req.file) settings.logoUrl = await uploadImage(req.file, "shopy/settings");
    else if (logoUrl) settings.logoUrl = logoUrl;

    await settings.save();
    return sendSuccess(res, 200, "Settings updated", settings);
  } catch (error) {
    return sendError(res, 500, error.message);
  }
};

// Admin Analytics
export const getAdminAnalytics = async (_req, res) => {
  try {
    const [totalUsers, totalOrders, totalProducts, totalCategories, orders, users] =
      await Promise.all([
        User.countDocuments(),
        Order.countDocuments(),
        Product.countDocuments(),
        Category.countDocuments(),
        Order.find().select("totalAmount createdAt"),
        User.find().select("createdAt"),
      ]);

    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const monthlyMap = new Map();

    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const key = `${d.getFullYear()}-${d.getMonth()}`;
      monthlyMap.set(key, { month: months[d.getMonth()], sales: 0, users: 0 });
    }

    for (const o of orders) {
      const d = new Date(o.createdAt);
      const key = `${d.getFullYear()}-${d.getMonth()}`;
      if (monthlyMap.has(key)) {
        monthlyMap.get(key).sales += o.totalAmount || 0;
      }
    }

    for (const u of users) {
      const d = new Date(u.createdAt);
      const key = `${d.getFullYear()}-${d.getMonth()}`;
      if (monthlyMap.has(key)) {
        monthlyMap.get(key).users += 1;
      }
    }

    const totalRevenue = orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);

    return sendSuccess(res, 200, "Analytics fetched", {
      kpis: { totalUsers, totalOrders, totalProducts, totalCategories, totalRevenue },
      monthly: Array.from(monthlyMap.values()),
    });
  } catch (error) {
    return sendError(res, 500, error.message);
  }
};
