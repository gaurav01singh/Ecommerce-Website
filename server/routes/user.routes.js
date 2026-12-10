import express from "express";
import { z } from "zod";
import {
  addAddress,
  deleteAddress,
  getAllUsers,
  updateAddress,
} from "../controllers/user.controller.js";
import { protect, requireAdmin } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";

const router = express.Router();

const addressSchema = z.object({
  label: z.string().optional(),
  fullName: z.string().min(2, "Full name is required"),
  phone: z.string().min(7, "Phone number is required"),
  street: z.string().min(3, "Street address is required"),
  landmark: z.string().optional(),
  city: z.string().min(2, "City is required"),
  state: z.string().min(2, "State is required"),
  pincode: z.string().min(4, "Pincode is required"),
  isDefault: z.boolean().optional(),
});

router.get("/", protect, requireAdmin, getAllUsers);
router.post("/address", protect, validate(addressSchema), addAddress);
router.put("/address/:id", protect, validate(addressSchema.partial()), updateAddress);
router.delete("/address/:id", protect, deleteAddress);

export default router;
