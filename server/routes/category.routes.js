import express from "express";
import {
  createCategory,
  deleteCategory,
  getCategories,
  updateCategory,
} from "../controllers/category.controller.js";
import { protect, requireAdmin } from "../middlewares/auth.middleware.js";
import { upload } from "../middlewares/upload.middleware.js";

const router = express.Router();

router.get("/", getCategories);
router.post("/", protect, requireAdmin, upload.single("image"), createCategory);
router.put("/:id", protect, requireAdmin, upload.single("image"), updateCategory);
router.delete("/:id", protect, requireAdmin, deleteCategory);

export default router;
