import { generateNanoId } from "../utils/helper.js";
import { getCustomShortUrl, saveShortUrl, updateUrlById } from "../dao/shortUrl.js";
import { BadRequestError, ConflictError, NotFoundError } from "../utils/errorHandler.js";

const SLUG_REGEX = /^[a-zA-Z0-9_-]{2,40}$/;
const RESERVED_SLUGS = new Set(["auth", "dashboard", "api", "health"]);

export const validateHttpUrl = (rawUrl) => {
  if (!rawUrl || typeof rawUrl !== "string") {
    throw new BadRequestError("URL is required");
  }

  let parsed;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    throw new BadRequestError("Invalid URL format");
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new BadRequestError("Only http and https URLs are allowed");
  }

  return parsed.toString();
};

const validateCustomSlug = async (rawSlug, excludeId = null) => {
  const customSlug = typeof rawSlug === "string" ? rawSlug.trim() : "";
  if (!customSlug) {
    return "";
  }

  if (!SLUG_REGEX.test(customSlug)) {
    throw new BadRequestError(
      "Slug must be 2-40 characters using only letters, numbers, '-' or '_'",
    );
  }
  if (RESERVED_SLUGS.has(customSlug.toLowerCase())) {
    throw new BadRequestError("This custom slug is reserved");
  }

  const exists = await getCustomShortUrl(customSlug);
  if (exists && (!excludeId || String(exists._id) !== String(excludeId))) {
    throw new ConflictError("Custom short URL already exists");
  }

  return customSlug;
};

const resolveShortCode = async (slug) => {
  const customSlug = await validateCustomSlug(slug);
  if (customSlug) {
    return customSlug;
  }

  const shortUrl = await generateNanoId(7);
  if (!shortUrl) {
    throw new Error("Failed to generate short URL");
  }
  return shortUrl;
};

export const parseExpiresAt = (expiresAt) => {
  if (expiresAt === null || expiresAt === undefined || expiresAt === "") {
    return null;
  }
  const parsed = new Date(expiresAt);
  if (Number.isNaN(parsed.getTime())) {
    throw new BadRequestError("Invalid expiration date");
  }
  if (parsed <= new Date()) {
    throw new BadRequestError("Expiration date must be in the future");
  }
  return parsed;
};

export const createShortUrlWithoutUser = async (url, slug = null) => {
  const shortUrl = await resolveShortCode(slug);
  await saveShortUrl(shortUrl, url);
  return shortUrl;
};

export const createShortUrlWithUser = async (url, userId, slug = null, expiresAt = null) => {
  const shortUrl = await resolveShortCode(slug);
  const validExpiresAt = parseExpiresAt(expiresAt);
  await saveShortUrl(shortUrl, url, userId, validExpiresAt);
  return shortUrl;
};

export const updateUserShortUrl = async (id, userId, payload = {}) => {
  const updates = {};

  if (payload.url !== undefined) {
    updates.full = validateHttpUrl(payload.url);
  }

  if (payload.slug !== undefined) {
    const validatedSlug = await validateCustomSlug(payload.slug, id);
    if (!validatedSlug) {
      throw new BadRequestError("Short slug cannot be empty");
    }
    updates.short = validatedSlug;
  }

  if (payload.expiresAt !== undefined) {
    updates.expiresAt = parseExpiresAt(payload.expiresAt);
  }

  if (payload.isActive !== undefined) {
    if (typeof payload.isActive !== "boolean") {
      throw new BadRequestError("isActive boolean is required");
    }
    updates.isActive = payload.isActive;
  }

  if (Object.keys(updates).length === 0) {
    throw new BadRequestError("No valid fields provided for update");
  }

  const updated = await updateUrlById(id, userId, updates);
  if (!updated) {
    throw new NotFoundError("Short URL not found");
  }

  return updated;
};
