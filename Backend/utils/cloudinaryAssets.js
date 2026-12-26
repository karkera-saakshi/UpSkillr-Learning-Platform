import cloudinary from "../config/cloudinary.js";

// https://res.cloudinary.com/<cloud>/video/upload/v123/upskillr/abc123.mp4
// -> { resourceType: "video", publicId: "upskillr/abc123" }
// (PDFs uploaded with resource_type "auto" are stored as "image"; other files as "raw".)
export const parseCloudinaryUrl = (url) => {
  if (typeof url !== "string") return null;
    const m = url.match(/^https?:\/\/res\.cloudinary\.com\/[^/]+\/(image|video|raw)\/(upload|authenticated)\/(?:s--[^/]+--\/)?(?:v\d+\/)?(.+)$/);
  if (!m) return null;
  const [, resourceType, type, rest] = m;
  let publicId = decodeURIComponent(rest.split("?")[0]);
  if (resourceType !== "raw") publicId = publicId.replace(/\.[^./]+$/, "");
  return { resourceType, type, publicId };
};

// Resolves for "ok", "not found" (already gone) and non-Cloudinary URLs (nothing to delete).
// Throws if Cloudinary fails, so the caller can keep the DB record and retry.
export const deleteCloudinaryAsset = async (url) => {
  const target = parseCloudinaryUrl(url);
  if (!target) return "skipped";
    const res = await cloudinary.uploader.destroy(target.publicId, {
    resource_type: target.resourceType,
    type: target.type,
    invalidate: true,
  });
  if (res.result === "ok" || res.result === "not found") return res.result;
  throw new Error(`Cloudinary refused to delete ${target.publicId}: ${res.result}`);
};

export const deleteCloudinaryAssets = async (urls) => {
  const results = await Promise.allSettled(urls.filter(Boolean).map(deleteCloudinaryAsset));
  const failed = results.filter((r) => r.status === "rejected");
  if (failed.length) {
    failed.forEach((f) => console.error("Cloudinary delete failed:", f.reason?.message || f.reason));
    throw new Error(`${failed.length} file(s) could not be deleted from Cloudinary`);
  }
};