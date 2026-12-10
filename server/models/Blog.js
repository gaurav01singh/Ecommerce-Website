import mongoose from "mongoose";

const blogSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    image: { type: String, required: true },
    excerpt: { type: String, default: "" },
    content: { type: String, required: true },
  },
  { timestamps: true }
);

export default mongoose.model("StoreBlog", blogSchema);
