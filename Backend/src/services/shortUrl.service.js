import { generateNanoId } from "../utils/helper.js";
import { getCustomShortUrl, saveShortUrl } from "../dao/shortUrl.js";
import { BadRequestError, ConflictError } from "../utils/errorHandler.js";

const SLUG_REGEX = /^[a-zA-Z0-9_-]{2,40}$/;
const RESERVED_SLUGS = new Set(["auth", "dashboard", "api", "health"]);

const resolveShortCode = async (slug) => {
  const customSlug = typeof slug === "string" ? slug.trim() : "";
  if (customSlug) {
    if (!SLUG_REGEX.test(customSlug)) {
      throw new BadRequestError(
        "Slug must be 2-40 characters using only letters, numbers, '-' or '_'",
      );
    }
    if (RESERVED_SLUGS.has(customSlug.toLowerCase())) {
      throw new BadRequestError("This custom slug is reserved");
    }

    const exists = await getCustomShortUrl(customSlug);
    if (exists) {
      throw new ConflictError("Custom short URL already exists");
    }
    return customSlug;
  }

  const shortUrl = await generateNanoId(7);
  if (!shortUrl) {
    throw new Error("Failed to generate short URL");
  }
  return shortUrl;
};

export const createShortUrlWithoutUser = async (url, slug = null) => {
  const shortUrl = await resolveShortCode(slug);
  await saveShortUrl(shortUrl, url);
  return shortUrl;
};

export const createShortUrlWithUser = async (url, userId, slug = null) => {
  const shortUrl = await resolveShortCode(slug);
  await saveShortUrl(shortUrl, url, userId);
  return shortUrl;
};
