import { createContext, useContext, useEffect, useState } from "react";
import toast from "react-hot-toast";
import api from "../api/axios";

const AdminAuthContext = createContext(null);

export const AdminAuthProvider = ({ children }) => {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/auth/session")
      .then((res) => {
        const u = res.data?.data?.user;
        if (u?.role === "admin") setAdmin(u);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const login = async (email, password) => {
    const { data } = await api.post("/auth/login", { email, password });
    const u = data.data.user;
    if (u.role !== "admin") {
      await api.post("/auth/logout");
      throw new Error("Admin privileges required");
    }
    setAdmin(u);
    toast.success("Welcome to Admin Dashboard");
    return u;
  };

  const logout = async () => {
    await api.post("/auth/logout");
    setAdmin(null);
    toast.success("Logged out");
  };

  return (
    <AdminAuthContext.Provider value={{ admin, loading, login, logout }}>
      {children}
    </AdminAuthContext.Provider>
  );
};

export const useAdminAuth = () => useContext(AdminAuthContext);
