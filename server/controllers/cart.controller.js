import Cart from "../models/Cart.js";
import Wishlist from "../models/Wishlist.js";
import Product from "../models/Product.js";
import { sendError, sendSuccess } from "../utils/response.js";

const populateCart = (userId) =>
  Cart.findOne({ user: userId }).populate({
    path: "items.product",
    select: "name slug price oldPrice images sizes stock",
  });

export const getCart = async (req, res) => {
  try {
    let cart = await populateCart(req.user._id);
    if (!cart) {
      cart = await Cart.create({ user: req.user._id, items: [] });
    }
    return sendSuccess(res, 200, "Cart fetched", cart);
  } catch (error) {
    return sendError(res, 500, error.message);
  }
};

export const addToCart = async (req, res) => {
  try {
    const { productId, size = "", quantity = 1 } = req.validatedBody;
    const product = await Product.findById(productId);
    if (!product) return sendError(res, 404, "Product not found");

    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) cart = await Cart.create({ user: req.user._id, items: [] });

    const existing = cart.items.find(
      (i) => i.product.toString() === productId && (i.size || "") === size
    );
    if (existing) {
      existing.quantity += quantity;
    } else {
      cart.items.push({ product: productId, size, quantity });
    }

    await cart.save();
    const populated = await populateCart(req.user._id);
    return sendSuccess(res, 200, "Added to cart", populated);
  } catch (error) {
    return sendError(res, 500, error.message);
  }
};

export const updateCartItem = async (req, res) => {
  try {
    const { quantity, size } = req.validatedBody;
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) return sendError(res, 404, "Cart not found");

    const item = cart.items.id(req.params.itemId);
    if (!item) return sendError(res, 404, "Cart item not found");

    if (quantity !== undefined) item.quantity = quantity;
    if (size !== undefined) item.size = size;

    await cart.save();
    const populated = await populateCart(req.user._id);
    return sendSuccess(res, 200, "Cart item updated", populated);
  } catch (error) {
    return sendError(res, 500, error.message);
  }
};

export const removeCartItem = async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) return sendError(res, 404, "Cart not found");

    const item = cart.items.id(req.params.itemId);
    if (!item) return sendError(res, 404, "Cart item not found");

    item.deleteOne();
    await cart.save();
    const populated = await populateCart(req.user._id);
    return sendSuccess(res, 200, "Item removed from cart", populated);
  } catch (error) {
    return sendError(res, 500, error.message);
  }
};

export const getWishlist = async (req, res) => {
  try {
    let wl = await Wishlist.findOne({ user: req.user._id }).populate("products");
    if (!wl) wl = await Wishlist.create({ user: req.user._id, products: [] });
    return sendSuccess(res, 200, "Wishlist fetched", wl.products);
  } catch (error) {
    return sendError(res, 500, error.message);
  }
};

export const toggleWishlist = async (req, res) => {
  try {
    const { productId } = req.body;
    if (!productId) return sendError(res, 400, "productId is required");

    let wl = await Wishlist.findOne({ user: req.user._id });
    if (!wl) wl = await Wishlist.create({ user: req.user._id, products: [] });

    const idx = wl.products.findIndex((id) => id.toString() === productId);
    let added = false;
    if (idx >= 0) {
      wl.products.splice(idx, 1);
    } else {
      wl.products.push(productId);
      added = true;
    }

    await wl.save();
    const populated = await Wishlist.findById(wl._id).populate("products");
    return sendSuccess(
      res,
      200,
      added ? "Added to wishlist" : "Removed from wishlist",
      populated.products
    );
  } catch (error) {
    return sendError(res, 500, error.message);
  }
};
