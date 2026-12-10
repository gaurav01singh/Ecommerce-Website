import { Link } from "react-router-dom";
import { useStore } from "../context/StoreContext";

export default function Footer() {
  const { settings } = useStore();
  return (
    <footer className="bg-slate-900 text-slate-300 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div>
          <h3 className="font-display font-bold text-white text-lg">
            {settings.siteName || "Shopy"}
          </h3>
          <p className="mt-2 text-sm text-slate-400">
            Curated electronics, fashion, and modern home essentials delivered to your doorstep.
          </p>
        </div>
        <div>
          <h4 className="font-semibold text-white text-sm mb-3">Shop</h4>
          <ul className="space-y-2 text-sm text-slate-400">
            <li><Link to="/products" className="hover:text-white">All Products</Link></li>
            <li><Link to="/products?category=smartphones" className="hover:text-white">Smartphones</Link></li>
            <li><Link to="/products?category=laptops" className="hover:text-white">Laptops</Link></li>
            <li><Link to="/products?category=womens-dresses" className="hover:text-white">Fashion</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold text-white text-sm mb-3">Account</h4>
          <ul className="space-y-2 text-sm text-slate-400">
            <li><Link to="/my-orders" className="hover:text-white">My Orders</Link></li>
            <li><Link to="/my-list" className="hover:text-white">Wishlist</Link></li>
            <li><Link to="/my-account/addresses" className="hover:text-white">Addresses</Link></li>
            <li><Link to="/cart" className="hover:text-white">Shopping Cart</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold text-white text-sm mb-3">Payments</h4>
          <p className="text-sm text-slate-400">
            Razorpay, PayPal & Cash on Delivery supported.
          </p>
          <img
            src="/media/Safecheckout.png"
            alt="Safe Checkout"
            className="mt-3 h-8 object-contain"
          />
        </div>
      </div>
      <div className="border-t border-slate-800 py-4 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} {settings.siteName || "Shopy"}. All rights reserved.
      </div>
    </footer>
  );
}
