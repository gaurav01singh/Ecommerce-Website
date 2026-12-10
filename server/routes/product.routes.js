import express from "express";
import { z } from "zod";
import {
  addProductReview,
  bulkDeleteProducts,
  createProduct,
  deleteProduct,
  getProductById,
  getProductReviews,
  getProducts,
  quickSearchProducts,
  updateProduct,
} from "../controllers/product.controller.js";
import { protect, requireAdmin } from "../middlewares/auth.middleware.js";
import { upload } from "../middlewares/upload.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";

const router = express.Router();

const reviewSchema = z.object({
  rating: z.number().min(1).max(5),
  comment: z.string().min(2, "Comment is required"),
});

router.get("/", getProducts);
router.get("/quick-search", quickSearchProducts);
router.post("/bulk-delete", protect, requireAdmin, bulkDeleteProducts);
router.get("/:id", getProductById);
router.post("/", protect, requireAdmin, upload.array("images", 6), createProduct);
router.put("/:id", protect, requireAdmin, upload.array("images", 6), updateProduct);
router.delete("/:id", protect, requireAdmin, deleteProduct);
router.get("/:id/reviews", getProductReviews);
router.post("/:id/reviews", protect, validate(reviewSchema), addProductReview);

export default router;
