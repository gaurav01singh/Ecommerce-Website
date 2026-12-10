import { createContext, useContext, useEffect, useState } from "react";
import toast from "react-hot-toast";
import api from "../api/axios";
import { useAuth } from "./AuthContext";

const StoreContext = createContext(null);

export const StoreProvider = ({ children }) => {
  const { user } = useAuth();
  const [categories, setCategories] = useState([]);
  const [settings, setSettings] = useState({ siteName: "Shopy", logoUrl: "/media/vendor-logo-1.webp" });
  const [cart, setCart] = useState({ items: [] });
  const [wishlist, setWishlist] = useState([]);

  useEffect(() => {
    Promise.all([api.get("/categories"), api.get("/settings/logo")])
      .then(([catRes, setRes]) => {
        if (catRes.data?.success) setCategories(catRes.data.data || []);
        if (setRes.data?.success && setRes.data.data) setSettings(setRes.data.data);
      })
      .catch(() => {});
  }, []);

  const refreshCartAndWishlist = async () => {
    if (!user) {
      setCart({ items: [] });
      setWishlist([]);
      return;
    }
    try {
      const [cRes, wRes] = await Promise.all([api.get("/cart"), api.get("/wishlist")]);
      if (cRes.data?.success) setCart(cRes.data.data || { items: [] });
      if (wRes.data?.success) setWishlist(wRes.data.data || []);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    refreshCartAndWishlist();
  }, [user?._id]);

  const addToCart = async (productId, size = "", quantity = 1) => {
    if (!user) {
      toast.error("Please login to add items to cart");
      return false;
    }
    try {
      const { data } = await api.post("/cart", { productId, size, quantity });
      setCart(data.data);
      toast.success("Added to cart");
      return true;
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to add to cart");
      return false;
    }
  };

  const updateCartItem = async (itemId, payload) => {
    try {
      const { data } = await api.put(`/cart/item/${itemId}`, payload);
      setCart(data.data);
      toast.success("Cart updated");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update cart");
    }
  };

  const removeCartItem = async (itemId) => {
    try {
      const { data } = await api.delete(`/cart/item/${itemId}`);
      setCart(data.data);
      toast.success("Removed from cart");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to remove item");
    }
  };

  const toggleWishlist = async (productId) => {
    if (!user) {
      toast.error("Please login to save to wishlist");
      return;
    }
    try {
      const { data } = await api.post("/wishlist/toggle", { productId });
      setWishlist(data.data || []);
      toast.success(data.message);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update wishlist");
    }
  };

  const isInWishlist = (productId) => wishlist.some((p) => p._id === productId);
  const cartCount = (cart?.items || []).reduce((acc, i) => acc + (i.quantity || 1), 0);

  return (
    <StoreContext.Provider
      value={{
        categories,
        settings,
        cart,
        cartCount,
        wishlist,
        addToCart,
        updateCartItem,
        removeCartItem,
        toggleWishlist,
        isInWishlist,
        refreshCartAndWishlist,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => useContext(StoreContext);
