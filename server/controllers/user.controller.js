import User from "../models/User.js";
import { escapeRegex } from "../utils/regex.js";
import { sendError, sendSuccess } from "../utils/response.js";

export const getAllUsers = async (req, res) => {
  try {
    const raw = req.query.search?.trim();
    const search = raw ? escapeRegex(raw) : "";
    const filter = search
      ? {
          $or: [
            { name: { $regex: search, $options: "i" } },
            { email: { $regex: search, $options: "i" } },
          ],
        }
      : {};
    const users = await User.find(filter)
      .select("-passwordHash -otpCode -otpExpiresAt")
      .sort({ createdAt: -1 });
    return sendSuccess(res, 200, "Users fetched", users);
  } catch (error) {
    return sendError(res, 500, error.message);
  }
};

export const addAddress = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return sendError(res, 404, "User not found");

    const addr = req.validatedBody;
    if (addr.isDefault || user.addresses.length === 0) {
      user.addresses.forEach((a) => {
        a.isDefault = false;
      });
      addr.isDefault = true;
    }
    user.addresses.push(addr);
    await user.save();
    return sendSuccess(res, 201, "Address added", user.addresses);
  } catch (error) {
    return sendError(res, 500, error.message);
  }
};

export const updateAddress = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return sendError(res, 404, "User not found");

    const addr = user.addresses.id(req.params.id);
    if (!addr) return sendError(res, 404, "Address not found");

    const updates = req.validatedBody;
    if (updates.isDefault) {
      user.addresses.forEach((a) => {
        a.isDefault = false;
      });
    }
    Object.assign(addr, updates);
    await user.save();
    return sendSuccess(res, 200, "Address updated", user.addresses);
  } catch (error) {
    return sendError(res, 500, error.message);
  }
};

export const deleteAddress = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return sendError(res, 404, "User not found");

    const addr = user.addresses.id(req.params.id);
    if (!addr) return sendError(res, 404, "Address not found");

    const wasDefault = addr.isDefault;
    addr.deleteOne();
    if (wasDefault && user.addresses.length > 0) {
      user.addresses[0].isDefault = true;
    }
    await user.save();
    return sendSuccess(res, 200, "Address deleted", user.addresses);
  } catch (error) {
    return sendError(res, 500, error.message);
  }
};
