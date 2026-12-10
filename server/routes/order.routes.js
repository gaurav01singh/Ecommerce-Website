import express from "express";
import { z } from "zod";
import {
  capturePaypalOrder,
  createCodOrder,
  createPaypalOrder,
  createRazorpayOrder,
  getAllOrders,
  getMyOrders,
  updateOrderStatus,
  verifyRazorpayOrder,
} from "../controllers/order.controller.js";
import { protect, requireAdmin } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";

const router = express.Router();

const statusSchema = z.object({
  orderStatus: z.enum(["Pending", "Confirmed", "Shipped", "Delivered", "Cancelled"]),
});

router.post("/razorpay/create", protect, createRazorpayOrder);
router.post("/razorpay/verify", protect, verifyRazorpayOrder);
router.post("/paypal/create", protect, createPaypalOrder);
router.post("/paypal/capture", protect, capturePaypalOrder);
router.post("/cod", protect, createCodOrder);
router.get("/my-orders", protect, getMyOrders);
router.get("/", protect, requireAdmin, getAllOrders);
router.patch("/:id/status", protect, requireAdmin, validate(statusSchema), updateOrderStatus);

export default router;
