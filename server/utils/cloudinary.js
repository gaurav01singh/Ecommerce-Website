import { v2 as cloudinary } from "cloudinary";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const UPLOADS_DIR = path.resolve(__dirname, "../../resources/Media/Uploads");

const hasCloudinary = () =>
  Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );

if (hasCloudinary()) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
}

/**
 * Uploads a multer file buffer to Cloudinary if configured, otherwise saves locally
 * under resources/Media/Uploads and returns a /media/Uploads/... URL.
 */
export const uploadImage = async (file, folder = "shopy") => {
  if (!file) return "";

  if (hasCloudinary()) {
    const b64 = Buffer.from(file.buffer).toString("base64");
    const dataUri = `data:${file.mimetype};base64,${b64}`;
    const result = await cloudinary.uploader.upload(dataUri, { folder });
    return result.secure_url;
  }

  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  const ext = path.extname(file.originalname || ".png") || ".png";
  const filename = `${Date.now()}-${Math.round(Math.random() * 1e6)}${ext}`;
  const dest = path.join(UPLOADS_DIR, filename);
  fs.writeFileSync(dest, file.buffer);
  return `/media/Uploads/${filename}`;
};
