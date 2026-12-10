import express from "express";
import {
  createBanner,
  createBlog,
  createSlide,
  deleteBanner,
  deleteBlog,
  deleteSlide,
  getAdminAnalytics,
  getBanners,
  getBlogs,
  getSiteSettings,
  getSlides,
  updateBlog,
  updateSiteSettings,
} from "../controllers/cms.controller.js";
import { protect, requireAdmin } from "../middlewares/auth.middleware.js";
import { upload } from "../middlewares/upload.middleware.js";

const router = express.Router();

router.get("/slides", getSlides);
router.post("/slides", protect, requireAdmin, upload.single("image"), createSlide);
router.delete("/slides/:id", protect, requireAdmin, deleteSlide);

router.get("/banners", getBanners);
router.post("/banners", protect, requireAdmin, upload.single("image"), createBanner);
router.delete("/banners/:id", protect, requireAdmin, deleteBanner);

router.get("/blogs", getBlogs);
router.post("/blogs", protect, requireAdmin, upload.single("image"), createBlog);
router.put("/blogs/:id", protect, requireAdmin, upload.single("image"), updateBlog);
router.delete("/blogs/:id", protect, requireAdmin, deleteBlog);

router.get("/settings/logo", getSiteSettings);
router.put("/settings/logo", protect, requireAdmin, upload.single("image"), updateSiteSettings);

router.get("/admin/analytics", protect, requireAdmin, getAdminAnalytics);

export default router;
