import "dotenv/config";
import cloudinary from "./config/cloudinary.js";

// tiny 1x1 PNG sent directly, no download involved
const tinyPng =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";

try {
  const r = await cloudinary.uploader.upload(tinyPng, { folder: "upskillr-test" });
  console.log("WORKS:", r.secure_url);
} catch (e) {
  console.log("FAILED:", e?.error?.message || e?.message, e?.error?.http_code || e?.http_code || "");
  console.log("DETAILS:", JSON.stringify(e, null, 2));
}