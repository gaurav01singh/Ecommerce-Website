import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { StoreProvider } from "./context/StoreContext";
import Header from "./components/Header";
import Footer from "./components/Footer";
import Seo from "./components/Seo";
import HomePage from "./pages/HomePage";
import ProductListPage from "./pages/ProductListPage";
import ProductDetailPage from "./pages/ProductDetailPage";
import Login from "./pages/Login";
import Register from "./pages/Register";
import VerifyOtp from "./pages/VerifyOtp";
import CartPage from "./pages/CartPage";
import WishlistPage from "./pages/WishlistPage";
import AddressesPage from "./pages/AddressesPage";
import CheckoutPage from "./pages/CheckoutPage";
import MyOrdersPage from "./pages/MyOrdersPage";

function ProtectedRoute({ title, children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="py-20 text-center text-sm text-slate-500">Loading...</div>;
  return user ? (
    <>
      <Seo title={title} noIndex />
      {children}
    </>
  ) : (
    <Navigate to="/login" replace />
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <StoreProvider>
          <Toaster position="top-right" />
          <div className="min-h-screen flex flex-col">
            <Header />
            <main className="flex-1">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/products" element={<ProductListPage />} />
                <Route path="/product/:id" element={<ProductDetailPage />} />
                <Route path="/login" element={<><Seo title="Sign In" noIndex /><Login /></>} />
                <Route path="/register" element={<><Seo title="Create Account" noIndex /><Register /></>} />
                <Route path="/verify-otp" element={<><Seo title="Verify Email" noIndex /><VerifyOtp /></>} />
                <Route path="/cart" element={<ProtectedRoute title="Shopping Cart"><CartPage /></ProtectedRoute>} />
                <Route path="/my-list" element={<ProtectedRoute title="Wishlist"><WishlistPage /></ProtectedRoute>} />
                <Route path="/my-account/addresses" element={<ProtectedRoute title="Saved Addresses"><AddressesPage /></ProtectedRoute>} />
                <Route path="/checkout" element={<ProtectedRoute title="Checkout"><CheckoutPage /></ProtectedRoute>} />
                <Route path="/my-orders" element={<ProtectedRoute title="My Orders"><MyOrdersPage /></ProtectedRoute>} />
              </Routes>
            </main>
            <Footer />
          </div>
        </StoreProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
