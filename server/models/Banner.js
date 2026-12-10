import mongoose from "mongoose";

const bannerSchema = new mongoose.Schema(
  {
    image: { type: String, required: true },
    title: { type: String, default: "" },
    link: { type: String, default: "/products" },
    section: { type: String, enum: ["primary", "secondary"], default: "primary" },
  },
  { timestamps: true }
);

export default mongoose.model("StoreBanner", bannerSchema);
