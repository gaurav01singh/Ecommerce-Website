import slugify from "slugify";
import Category from "../models/Category.js";
import { uploadImage } from "../utils/cloudinary.js";
import { cacheGet, cacheInvalidate, cacheSet } from "../utils/cache.js";
import { sendError, sendSuccess } from "../utils/response.js";

export const getCategories = async (_req, res) => {
  try {
    const cached = cacheGet("categories:all");
    if (cached) return sendSuccess(res, 200, "Categories fetched", cached);
    const categories = await Category.find().sort({ name: 1 }).lean();
    cacheSet("categories:all", categories, 120_000);
    return sendSuccess(res, 200, "Categories fetched", categories);
  } catch (error) {
    return sendError(res, 500, error.message);
  }
};

export const createCategory = async (req, res) => {
  try {
    const { name, imageUrl } = req.body;
    if (!name?.trim()) return sendError(res, 400, "Category name is required");

    const slug = slugify(name, { lower: true, strict: true });
    const existing = await Category.findOne({ slug });
    if (existing) return sendError(res, 409, "Category already exists");

    const image = req.file
      ? await uploadImage(req.file, "shopy/categories")
      : imageUrl || "/media/Categories/homev3-electronics.webp";

    const category = await Category.create({ name: name.trim(), slug, image });
    cacheInvalidate("categories:");
    return sendSuccess(res, 201, "Category created", category);
  } catch (error) {
    return sendError(res, 500, error.message);
  }
};

export const updateCategory = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) return sendError(res, 404, "Category not found");

    const { name, imageUrl } = req.body;
    if (name?.trim()) {
      category.name = name.trim();
      category.slug = slugify(name, { lower: true, strict: true });
    }
    if (req.file) {
      category.image = await uploadImage(req.file, "shopy/categories");
    } else if (imageUrl) {
      category.image = imageUrl;
    }

    await category.save();
    cacheInvalidate("categories:");
    return sendSuccess(res, 200, "Category updated", category);
  } catch (error) {
    return sendError(res, 500, error.message);
  }
};

export const deleteCategory = async (req, res) => {
  try {
    const deleted = await Category.findByIdAndDelete(req.params.id);
    if (!deleted) return sendError(res, 404, "Category not found");
    cacheInvalidate("categories:");
    return sendSuccess(res, 200, "Category deleted", deleted);
  } catch (error) {
    return sendError(res, 500, error.message);
  }
};
