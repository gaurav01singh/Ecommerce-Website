import express from "express";
import { z } from "zod";
import {
  addToCart,
  getCart,
  getWishlist,
  removeCartItem,
  toggleWishlist,
  updateCartItem,
} from "../controllers/cart.controller.js";
import { protect } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";

const router = express.Router();

const addCartSchema = z.object({
  productId: z.string().min(1, "productId is required"),
  size: z.string().optional(),
  quantity: z.number().int().min(1).optional(),
});

const updateCartSchema = z.object({
  size: z.string().optional(),
  quantity: z.number().int().min(1).optional(),
});

router.get("/cart", protect, getCart);
router.post("/cart", protect, validate(addCartSchema), addToCart);
router.put("/cart/item/:itemId", protect, validate(updateCartSchema), updateCartItem);
router.delete("/cart/item/:itemId", protect, removeCartItem);

router.get("/wishlist", protect, getWishlist);
router.post("/wishlist/toggle", protect, toggleWishlist);

export default router;
