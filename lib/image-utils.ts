const NEXT_IMAGE_HOST_ALLOWLIST = new Set(["images.unsplash.com"]);
const CLOUDINARY_UPLOAD_SEGMENT = "/image/upload/";

/**
 * Inserts Cloudinary on-the-fly optimization parameters (`f_auto,q_auto,w_<width>,c_limit`)
 * into `res.cloudinary.com` upload URLs when not already present.
 */
export function optimizeCloudinaryUrl(src: string, width = 320): string {
  const trimmed = src.trim();
  if (!trimmed) return src;

  try {
    const parsed = new URL(trimmed);
    if (
      parsed.protocol !== "https:" ||
      parsed.hostname !== "res.cloudinary.com"
    ) {
      return src;
    }

    const uploadIndex = parsed.pathname.indexOf(CLOUDINARY_UPLOAD_SEGMENT);
    if (uploadIndex === -1) {
      return src;
    }

    const prefix = parsed.pathname.slice(
      0,
      uploadIndex + CLOUDINARY_UPLOAD_SEGMENT.length
    );
    const remainder = parsed.pathname.slice(
      uploadIndex + CLOUDINARY_UPLOAD_SEGMENT.length
    );
    const firstSegment = remainder.split("/")[0] ?? "";

    if (firstSegment.includes("f_auto")) {
      return src;
    }

    parsed.pathname = `${prefix}f_auto,q_auto,w_${width},c_limit/${remainder}`;
    return parsed.toString();
  } catch {
    return src;
  }
}

/**
 * Uses Next.js image optimization only for local static assets and allowlisted
 * non-Cloudinary hosts; Cloudinary URLs are served directly via Cloudinary CDN transforms.
 */
export function shouldUseNextImageOptimization(src: string): boolean {
  if (src.startsWith("/")) return true;

  try {
    const parsed = new URL(src);
    return (
      parsed.protocol === "https:" &&
      NEXT_IMAGE_HOST_ALLOWLIST.has(parsed.hostname)
    );
  } catch {
    return false;
  }
}

