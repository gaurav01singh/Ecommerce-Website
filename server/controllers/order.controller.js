import crypto from "crypto";
import Razorpay from "razorpay";
import Cart from "../models/Cart.js";
import Order from "../models/Order.js";
import Product from "../models/Product.js";
import { sendError, sendSuccess } from "../utils/response.js";

const hasRealRazorpay = () =>
  Boolean(
    process.env.RAZORPAY_KEY_ID &&
      !process.env.RAZORPAY_KEY_ID.includes("placeholder") &&
      process.env.RAZORPAY_KEY_SECRET &&
      !process.env.RAZORPAY_KEY_SECRET.includes("placeholder")
  );

const buildOrderFromCart = async (userId) => {
  const cart = await Cart.findOne({ user: userId }).populate("items.product");
  if (!cart || cart.items.length === 0) {
    throw new Error("Your cart is empty");
  }
  const validCartItems = cart.items.filter((i) => i.product !== null);
  if (validCartItems.length === 0) {
    throw new Error("Products in your cart are no longer available");
  }
  for (const i of validCartItems) {
    if (i.product.stock < i.quantity) {
      throw new Error(`Insufficient stock for ${i.product.name}`);
    }
  }
  const items = validCartItems.map((i) => ({
    product: i.product._id,
    name: i.product.name,
    image: i.product.images?.[0] || "",
    price: i.product.price,
    size: i.size || "",
    quantity: i.quantity,
  }));
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shipping = subtotal > 999 || subtotal === 0 ? 0 : 99;
  const totalAmount = subtotal + shipping;
  return { cart, items, totalAmount };
};

const decrementStock = async (items) => {
  await Promise.all(
    items.map((item) =>
      Product.findByIdAndUpdate(item.product, { $inc: { stock: -item.quantity } })
    )
  );
};

export const createRazorpayOrder = async (req, res) => {
  try {
    const { totalAmount } = await buildOrderFromCart(req.user._id);

    if (hasRealRazorpay()) {
      const rzp = new Razorpay({
        key_id: process.env.RAZORPAY_KEY_ID,
        key_secret: process.env.RAZORPAY_KEY_SECRET,
      });
      const rzpOrder = await rzp.orders.create({
        amount: Math.round(totalAmount * 100),
        currency: "INR",
        receipt: `rcpt_${Date.now()}`,
      });
      return sendSuccess(res, 200, "Razorpay order created", {
        orderId: rzpOrder.id,
        amount: rzpOrder.amount,
        currency: rzpOrder.currency,
        keyId: process.env.RAZORPAY_KEY_ID,
        mock: false,
      });
    }

    return sendSuccess(res, 200, "Razorpay test order created", {
      orderId: `order_test_${Date.now()}`,
      amount: Math.round(totalAmount * 100),
      currency: "INR",
      keyId: process.env.RAZORPAY_KEY_ID || "rzp_test_placeholder",
      mock: true,
    });
  } catch (error) {
    return sendError(res, 400, error.message);
  }
};

export const verifyRazorpayOrder = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, shippingAddress, mock } =
      req.body;
    if (!shippingAddress) return sendError(res, 400, "Shipping address is required");

    if (!mock && hasRealRazorpay()) {
      const expected = crypto
        .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
        .update(`${razorpay_order_id}|${razorpay_payment_id}`)
        .digest("hex");
      if (expected !== razorpay_signature) {
        return sendError(res, 400, "Razorpay signature verification failed");
      }
    }

    const { cart, items, totalAmount } = await buildOrderFromCart(req.user._id);
    const order = await Order.create({
      user: req.user._id,
      items,
      shippingAddress,
      paymentMethod: "RAZORPAY",
      paymentStatus: "PAID",
      paymentId: razorpay_payment_id || `pay_test_${Date.now()}`,
      totalAmount,
      orderStatus: "Confirmed",
    });

    await decrementStock(items);
    cart.items = [];
    await cart.save();
    return sendSuccess(res, 201, "Order placed via Razorpay", order);
  } catch (error) {
    return sendError(res, 400, error.message);
  }
};

export const createPaypalOrder = async (req, res) => {
  try {
    const { totalAmount } = await buildOrderFromCart(req.user._id);
    return sendSuccess(res, 200, "PayPal order initialized", {
      paypalOrderId: `PAYPAL_TEST_${Date.now()}`,
      amount: totalAmount,
      currency: "USD",
    });
  } catch (error) {
    return sendError(res, 400, error.message);
  }
};

export const capturePaypalOrder = async (req, res) => {
  try {
    const { paypalOrderId, shippingAddress } = req.body;
    if (!shippingAddress) return sendError(res, 400, "Shipping address is required");

    const { cart, items, totalAmount } = await buildOrderFromCart(req.user._id);
    const order = await Order.create({
      user: req.user._id,
      items,
      shippingAddress,
      paymentMethod: "PAYPAL",
      paymentStatus: "PAID",
      paymentId: paypalOrderId || `PAYPAL_${Date.now()}`,
      totalAmount,
      orderStatus: "Confirmed",
    });

    await decrementStock(items);
    cart.items = [];
    await cart.save();
    return sendSuccess(res, 201, "Order placed via PayPal", order);
  } catch (error) {
    return sendError(res, 400, error.message);
  }
};

export const createCodOrder = async (req, res) => {
  try {
    const { shippingAddress } = req.body;
    if (!shippingAddress) return sendError(res, 400, "Shipping address is required");

    const { cart, items, totalAmount } = await buildOrderFromCart(req.user._id);
    const order = await Order.create({
      user: req.user._id,
      items,
      shippingAddress,
      paymentMethod: "COD",
      paymentStatus: "COD_PENDING",
      totalAmount,
      orderStatus: "Pending",
    });

    await decrementStock(items);
    cart.items = [];
    await cart.save();
    return sendSuccess(res, 201, "Order placed with Cash on Delivery", order);
  } catch (error) {
    return sendError(res, 400, error.message);
  }
};

export const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    return sendSuccess(res, 200, "My orders fetched", orders);
  } catch (error) {
    return sendError(res, 500, error.message);
  }
};

export const getAllOrders = async (_req, res) => {
  try {
    const orders = await Order.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 });
    return sendSuccess(res, 200, "All orders fetched", orders);
  } catch (error) {
    return sendError(res, 500, error.message);
  }
};

export const updateOrderStatus = async (req, res) => {
  try {
    const { orderStatus } = req.validatedBody;
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { orderStatus },
      { new: true }
    ).populate("user", "name email");
    if (!order) return sendError(res, 404, "Order not found");
    return sendSuccess(res, 200, "Order status updated", order);
  } catch (error) {
    return sendError(res, 500, error.message);
  }
};
