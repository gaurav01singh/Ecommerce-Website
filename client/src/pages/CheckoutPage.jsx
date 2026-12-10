import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CheckCircle2, CreditCard, ShieldCheck, Truck } from "lucide-react";
import toast from "react-hot-toast";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { useStore } from "../context/StoreContext";

export default function CheckoutPage() {
  const { user } = useAuth();
  const { cart, refreshCartAndWishlist } = useStore();
  const navigate = useNavigate();

  const addresses = user?.addresses || [];
  const defaultIdx = Math.max(0, addresses.findIndex((a) => a.isDefault));
  const [selectedIdx, setSelectedIdx] = useState(defaultIdx);
  const [paymentMethod, setPaymentMethod] = useState("COD");
  const [placing, setPlacing] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  const items = cart?.items || [];
  const subtotal = items.reduce((s, i) => s + (i.product?.price || 0) * (i.quantity || 1), 0);
  const shipping = subtotal > 999 || subtotal === 0 ? 0 : 99;
  const total = subtotal + shipping;

  const handlePlaceOrder = async () => {
    const shippingAddress = addresses[selectedIdx];
    if (!shippingAddress) {
      toast.error("Please add/select a delivery address first");
      return;
    }

    setPlacing(true);
    try {
      let orderRes;
      if (paymentMethod === "COD") {
        orderRes = await api.post("/orders/cod", { shippingAddress });
      } else if (paymentMethod === "RAZORPAY") {
        const { data: createRes } = await api.post("/orders/razorpay/create");
        orderRes = await api.post("/orders/razorpay/verify", {
          razorpay_order_id: createRes.data.orderId,
          razorpay_payment_id: `pay_test_${Date.now()}`,
          razorpay_signature: "test_sig",
          shippingAddress,
          mock: createRes.data.mock,
        });
      } else {
        const { data: createRes } = await api.post("/orders/paypal/create");
        orderRes = await api.post("/orders/paypal/capture", {
          paypalOrderId: createRes.data.paypalOrderId,
          shippingAddress,
        });
      }

      setConfirmedOrder(orderRes.data.data);
      await refreshCartAndWishlist();
      toast.success("Order placed successfully!");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to place order");
    } finally {
      setPlacing(false);
    }
  };

  if (confirmedOrder) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <CheckCircle2 className="w-16 h-16 mx-auto text-emerald-500" />
        <h1 className="mt-4 text-3xl font-display font-bold text-slate-900">Order confirmed</h1>
        <p className="mt-2 text-sm text-slate-600">
          Order #{confirmedOrder._id.slice(-8).toUpperCase()} has been placed via{" "}
          <span className="font-semibold">{confirmedOrder.paymentMethod}</span>.
        </p>
        <div className="mt-8 flex justify-center gap-3">
          <Link
            to="/my-orders"
            className="px-6 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold"
          >
            View My Orders
          </Link>
          <Link
            to="/products"
            className="px-6 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-sm font-semibold"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="text-2xl font-display font-bold text-slate-900 mb-6">Checkout</h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 space-y-6">
          {/* Step 1: Delivery Address */}
          <section className="p-6 rounded-2xl border border-slate-200 bg-white">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display font-bold text-slate-900">1. Delivery Address</h2>
              <Link to="/my-account/addresses" className="text-xs font-semibold text-rose-600 hover:underline">
                + Add / Manage
              </Link>
            </div>
            {addresses.length === 0 ? (
              <p className="text-sm text-slate-500">
                No saved addresses.{" "}
                <button
                  type="button"
                  onClick={() => navigate("/my-account/addresses")}
                  className="text-rose-600 font-semibold underline"
                >
                  Add an address
                </button>
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {addresses.map((addr, idx) => (
                  <label
                    key={addr._id}
                    className={`p-3.5 rounded-xl border cursor-pointer transition ${
                      selectedIdx === idx
                        ? "border-rose-600 bg-rose-50/40"
                        : "border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    <input
                      type="radio"
                      name="address"
                      checked={selectedIdx === idx}
                      onChange={() => setSelectedIdx(idx)}
                      className="sr-only"
                    />
                    <span className="text-xs font-bold uppercase text-rose-600">{addr.label}</span>
                    <p className="text-sm font-semibold text-slate-900 mt-1">{addr.fullName}</p>
                    <p className="text-xs text-slate-600 mt-0.5">
                      {addr.street}, {addr.city}, {addr.state} - {addr.pincode}
                    </p>
                  </label>
                ))}
              </div>
            )}
          </section>

          {/* Step 2: Payment Method */}
          <section className="p-6 rounded-2xl border border-slate-200 bg-white space-y-3">
            <h2 className="font-display font-bold text-slate-900 mb-3">2. Payment Method</h2>
            {[
              { id: "RAZORPAY", label: "Razorpay (UPI / Cards / Netbanking)", icon: CreditCard },
              { id: "PAYPAL", label: "PayPal Sandbox", icon: ShieldCheck },
              { id: "COD", label: "Cash on Delivery (COD)", icon: Truck },
            ].map((m) => {
              const Icon = m.icon;
              return (
                <label
                  key={m.id}
                  className={`flex items-center gap-3 p-3.5 rounded-xl border cursor-pointer ${
                    paymentMethod === m.id
                      ? "border-rose-600 bg-rose-50/40"
                      : "border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === m.id}
                    onChange={() => setPaymentMethod(m.id)}
                    className="text-rose-600 focus:ring-rose-600"
                  />
                  <Icon className="w-5 h-5 text-slate-700" />
                  <span className="text-sm font-semibold text-slate-900">{m.label}</span>
                </label>
              );
            })}
          </section>
        </div>

        {/* Summary */}
        <div className="lg:col-span-5">
          <div className="p-6 rounded-2xl border border-slate-200 bg-slate-50 space-y-4 sticky top-28">
            <h2 className="font-display font-bold text-lg text-slate-900">Order Summary</h2>
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {items.map((i) => (
                <div key={i._id} className="flex justify-between text-xs text-slate-700">
                  <span className="truncate pr-2">
                    {i.product?.name} × {i.quantity}
                  </span>
                  <span className="tabular-nums font-semibold">
                    ₹{((i.product?.price || 0) * i.quantity).toLocaleString("en-IN")}
                  </span>
                </div>
              ))}
            </div>
            <div className="border-t border-slate-200 pt-3 space-y-1.5 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span className="tabular-nums">₹{subtotal.toLocaleString("en-IN")}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Shipping</span>
                <span className="tabular-nums">{shipping === 0 ? "Free" : `₹${shipping}`}</span>
              </div>
              <div className="flex justify-between font-bold text-slate-900 text-base pt-1">
                <span>Total</span>
                <span className="tabular-nums">₹{total.toLocaleString("en-IN")}</span>
              </div>
            </div>
            <button
              type="button"
              disabled={placing || items.length === 0}
              onClick={handlePlaceOrder}
              className="w-full py-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold transition disabled:opacity-50"
            >
              {placing ? "Processing..." : `Place Order (₹${total.toLocaleString("en-IN")})`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
