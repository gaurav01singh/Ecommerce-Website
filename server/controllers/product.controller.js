import mongoose from "mongoose";
import slugify from "slugify";
import Category from "../models/Category.js";
import Product from "../models/Product.js";
import Review from "../models/Review.js";
import { uploadImage } from "../utils/cloudinary.js";
import { escapeRegex } from "../utils/regex.js";
import { sendError, sendSuccess } from "../utils/response.js";

export const getProducts = async (req, res) => {
  try {
    const { categories, category, minPrice, maxPrice, minRating, search, popular, sort } =
      req.query;

    const filter = {};

    const slugList = [];
    if (categories) slugList.push(...categories.split(",").map((s) => s.trim()).filter(Boolean));
    if (category) slugList.push(category.trim());

    if (slugList.length > 0) {
      const ids = [];
      const slugs = [];
      for (const item of slugList) {
        if (mongoose.Types.ObjectId.isValid(item)) ids.push(item);
        else slugs.push(item.toLowerCase());
      }
      if (slugs.length > 0) {
        const cats = await Category.find({ slug: { $in: slugs } }).select("_id");
        ids.push(...cats.map((c) => c._id));
      }
      filter.category = { $in: ids };
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.price = {};
      if (minPrice !== undefined && minPrice !== "") filter.price.$gte = Number(minPrice);
      if (maxPrice !== undefined && maxPrice !== "") filter.price.$lte = Number(maxPrice);
    }

    if (minRating !== undefined && minRating !== "") {
      filter.rating = { $gte: Number(minRating) };
    }

    if (popular === "true") {
      filter.isPopular = true;
    }

    if (search?.trim()) {
      const q = escapeRegex(search.trim());
      filter.$or = [
        { name: { $regex: q, $options: "i" } },
        { description: { $regex: q, $options: "i" } },
      ];
    }

    let sortObj = { createdAt: -1 };
    if (sort === "price_asc") sortObj = { price: 1 };
    else if (sort === "price_desc") sortObj = { price: -1 };
    else if (sort === "rating") sortObj = { rating: -1 };

    const products = await Product.find(filter)
      .populate("category", "name slug")
      .sort(sortObj);

    return sendSuccess(res, 200, "Products fetched", products);
  } catch (error) {
    return sendError(res, 500, error.message);
  }
};

export const quickSearchProducts = async (req, res) => {
  try {
    const raw = (req.query.q || "").trim();
    if (!raw) return sendSuccess(res, 200, "Quick search results", []);
    const q = escapeRegex(raw);

    const products = await Product.find({
      $or: [
        { name: { $regex: q, $options: "i" } },
        { description: { $regex: q, $options: "i" } },
      ],
    })
      .select("name slug price oldPrice images category")
      .populate("category", "name slug")
      .sort({ rating: -1 })
      .limit(6)
      .lean();

    return sendSuccess(res, 200, "Quick search results", products);
  } catch (error) {
    return sendError(res, 500, error.message);
  }
};

export const getProductById = async (req, res) => {
  try {
    const { id } = req.params;
    const query = mongoose.Types.ObjectId.isValid(id) ? { _id: id } : { slug: id };
    const product = await Product.findOne(query).populate("category", "name slug");
    if (!product) return sendError(res, 404, "Product not found");
    return sendSuccess(res, 200, "Product fetched", product);
  } catch (error) {
    return sendError(res, 500, error.message);
  }
};

export const createProduct = async (req, res) => {
  try {
    const { name, description, category, price, oldPrice, stock, sizes, isPopular, imageUrls } =
      req.body;
    if (!name || !description || !category || price === undefined) {
      return sendError(res, 400, "Name, description, category, and price are required");
    }

    let slug = slugify(name, { lower: true, strict: true });
    const dup = await Product.findOne({ slug });
    if (dup) slug = `${slug}-${Date.now()}`;

    const uploadedImages = [];
    if (req.files?.length) {
      for (const file of req.files) {
        uploadedImages.push(await uploadImage(file, "shopy/products"));
      }
    }
    if (imageUrls) {
      const parsed = Array.isArray(imageUrls)
        ? imageUrls
        : String(imageUrls)
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean);
      uploadedImages.push(...parsed);
    }

    let parsedSizes = [];
    if (sizes) {
      parsedSizes = Array.isArray(sizes)
        ? sizes
        : String(sizes)
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean);
    }

    const product = await Product.create({
      name: name.trim(),
      slug,
      description,
      category,
      price: Number(price),
      oldPrice: Number(oldPrice || 0),
      stock: Number(stock || 0),
      sizes: parsedSizes,
      images: uploadedImages.length ? uploadedImages : ["/media/iphone-14-pro-1.jpg.webp"],
      isPopular: isPopular === true || isPopular === "true",
    });

    const populated = await product.populate("category", "name slug");
    return sendSuccess(res, 201, "Product created", populated);
  } catch (error) {
    return sendError(res, 500, error.message);
  }
};

export const updateProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return sendError(res, 404, "Product not found");

    const { name, description, category, price, oldPrice, stock, sizes, isPopular } = req.body;
    if (name) {
      product.name = name.trim();
      product.slug = slugify(name, { lower: true, strict: true });
    }
    if (description !== undefined) product.description = description;
    if (category) product.category = category;
    if (price !== undefined) product.price = Number(price);
    if (oldPrice !== undefined) product.oldPrice = Number(oldPrice);
    if (stock !== undefined) product.stock = Number(stock);
    if (isPopular !== undefined) product.isPopular = isPopular === true || isPopular === "true";
    if (sizes !== undefined) {
      product.sizes = Array.isArray(sizes)
        ? sizes
        : String(sizes)
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean);
    }

    if (req.files?.length) {
      const uploaded = [];
      for (const file of req.files) {
        uploaded.push(await uploadImage(file, "shopy/products"));
      }
      product.images = uploaded;
    }

    await product.save();
    const populated = await product.populate("category", "name slug");
    return sendSuccess(res, 200, "Product updated", populated);
  } catch (error) {
    return sendError(res, 500, error.message);
  }
};

export const deleteProduct = async (req, res) => {
  try {
    const deleted = await Product.findByIdAndDelete(req.params.id);
    if (!deleted) return sendError(res, 404, "Product not found");
    return sendSuccess(res, 200, "Product deleted", deleted);
  } catch (error) {
    return sendError(res, 500, error.message);
  }
};

export const bulkDeleteProducts = async (req, res) => {
  try {
    const { ids } = req.body;
    if (!Array.isArray(ids) || ids.length === 0) {
      return sendError(res, 400, "Product ids array is required");
    }
    const result = await Product.deleteMany({ _id: { $in: ids } });
    return sendSuccess(res, 200, `Deleted ${result.deletedCount} products`, {
      deletedCount: result.deletedCount,
    });
  } catch (error) {
    return sendError(res, 500, error.message);
  }
};

export const getProductReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ product: req.params.id }).sort({ createdAt: -1 });
    return sendSuccess(res, 200, "Reviews fetched", reviews);
  } catch (error) {
    return sendError(res, 500, error.message);
  }
};

export const addProductReview = async (req, res) => {
  try {
    const { rating, comment } = req.validatedBody;
    const product = await Product.findById(req.params.id);
    if (!product) return sendError(res, 404, "Product not found");

    const review = await Review.create({
      product: product._id,
      user: req.user._id,
      userName: req.user.name,
      rating,
      comment,
    });

    const allReviews = await Review.find({ product: product._id });
    const avg =
      allReviews.reduce((sum, r) => sum + r.rating, 0) / (allReviews.length || 1);
    product.rating = Number(avg.toFixed(2));
    product.numReviews = allReviews.length;
    await product.save();

    return sendSuccess(res, 201, "Review submitted", {
      review,
      rating: product.rating,
      numReviews: product.numReviews,
    });
  } catch (error) {
    return sendError(res, 500, error.message);
  }
};
