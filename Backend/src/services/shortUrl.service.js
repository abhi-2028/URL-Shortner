import { generateNanoId } from "../utils/helper.js";
import { getCustomShortUrl, saveShortUrl } from "../dao/shortUrl.js";
import { ConflictError } from "../utils/errorHandler.js";

const resolveShortCode = async (slug) => {
  const customSlug = typeof slug === "string" ? slug.trim() : "";
  if (customSlug) {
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
