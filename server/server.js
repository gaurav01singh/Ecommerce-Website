import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import cookieParser from "cookie-parser";
import morgan from "morgan";
import path from "path";
import { fileURLToPath } from "url";
import mongoose from "mongoose";
import { connectDB } from "./config/db.js";
import authRoutes from "./routes/auth.routes.js";
import userRoutes from "./routes/user.routes.js";
import categoryRoutes from "./routes/category.routes.js";
import productRoutes from "./routes/product.routes.js";
import cartRoutes from "./routes/cart.routes.js";
import orderRoutes from "./routes/order.routes.js";
import cmsRoutes from "./routes/cms.routes.js";
import seoRoutes from "./routes/seo.routes.js";
import { rateLimit } from "./middlewares/rateLimit.middleware.js";
import { sendError } from "./utils/response.js";

dotenv.config();
await connectDB();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();

app.use(
  cors({
    origin: [
      process.env.CLIENT_URL || "http://localhost:5173",
      process.env.ADMIN_URL || "http://localhost:5174",
      "http://localhost:3000",
    ],
    credentials: true,
  })
);
app.use(express.json({ limit: "10mb" }));
app.use(cookieParser());
app.use(morgan("dev"));

// Serve local & downloaded media assets
app.use("/media", express.static(path.resolve(__dirname, "../resources/Media")));

app.get("/", (_req, res) => {
  res.json({
    success: true,
    message: "Shopy E-Commerce API is running",
    data: { health: "/api/v1/health", apiBase: "/api/v1" },
  });
});

app.get("/api/v1/health", (_req, res) => {
  res.json({
    success: true,
    message: "Server healthy",
    data: {
      timestamp: Date.now(),
      dbConnected: mongoose.connection.readyState === 1,
    },
  });
});

app.use("/api/v1/auth", rateLimit({ windowMs: 60_000, max: 60 }), authRoutes);
app.use("/api/v1", rateLimit({ windowMs: 60_000, max: 300 }));
app.use("/api/v1/users", userRoutes);
app.use("/api/v1/categories", categoryRoutes);
app.use("/api/v1/products", productRoutes);
app.use("/api/v1", cartRoutes);
app.use("/api/v1/orders", orderRoutes);
app.use("/api/v1", cmsRoutes);
app.use("/", seoRoutes);

app.use((err, _req, res, _next) => {
  console.error(err);
  return sendError(res, err.status || 500, err.message || "Internal server error");
});

const PORT = process.env.PORT || 8081;
if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`API server running on http://localhost:${PORT}`);
  });
}

export default app;
