import mongoose from "mongoose";

const homeSlideSchema = new mongoose.Schema(
  {
    image: { type: String, required: true },
    title: { type: String, default: "" },
    link: { type: String, default: "/products" },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.model("StoreHomeSlide", homeSlideSchema);
