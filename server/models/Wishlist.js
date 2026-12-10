import mongoose from "mongoose";

const wishlistSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "StoreUser", required: true, unique: true },
    products: [{ type: mongoose.Schema.Types.ObjectId, ref: "StoreProduct" }],
  },
  { timestamps: true }
);

export default mongoose.model("StoreWishlist", wishlistSchema);
