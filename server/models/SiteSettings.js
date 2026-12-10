import mongoose from "mongoose";

const siteSettingsSchema = new mongoose.Schema(
  {
    logoUrl: { type: String, default: "/media/vendor-logo-1.webp" },
    siteName: { type: String, default: "Shopy" },
  },
  { timestamps: true }
);

export default mongoose.model("StoreSiteSettings", siteSettingsSchema);
