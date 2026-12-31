import { generateNanoId } from "../utils/helper.js";
import {
  findUrlByIdAndUser,
  getCustomShortUrl,
  saveShortUrl,
  updateUrlById,
} from "../dao/shortUrl.js";
import { invalidateShortUrlCache } from "./redirectCache.service.js";
import { BadRequestError, ConflictError, NotFoundError } from "../utils/errorHandler.js";

const SLUG_REGEX = /^[a-zA-Z0-9_-]{2,40}$/;
export const RESERVED_SLUGS = new Set(["auth", "dashboard", "not-found", "api", "health"]);
const MAX_URL_LENGTH = 2048;
const MAX_NANOID_RETRIES = 3;

export const validateHttpUrl = (rawUrl) => {
  if (!rawUrl || typeof rawUrl !== "string") {
    throw new BadRequestError("URL is required");
  }

  const trimmed = rawUrl.trim();
  if (trimmed.length > MAX_URL_LENGTH) {
    throw new BadRequestError(`URL must be ${MAX_URL_LENGTH} characters or fewer`);
  }

  let parsed;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new BadRequestError("Invalid URL format");
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new BadRequestError("Only http and https URLs are allowed");
  }

  if (parsed.username || parsed.password) {
    throw new BadRequestError("URLs with embedded credentials are not allowed");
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

const saveWithUniqueSlug = async ({ url, userId = null, slug = null, expiresAt = null }) => {
  const customSlug = await validateCustomSlug(slug);
  if (customSlug) {
    await saveShortUrl(customSlug, url, userId, expiresAt);
    await invalidateShortUrlCache(customSlug);
    return customSlug;
  }

  for (let attempt = 0; attempt < MAX_NANOID_RETRIES; attempt += 1) {
    const generated = await generateNanoId(7);
    if (!generated) {
      throw new Error("Failed to generate short URL");
    }
    try {
      await saveShortUrl(generated, url, userId, expiresAt);
      await invalidateShortUrlCache(generated);
      return generated;
    } catch (error) {
      if (error instanceof ConflictError && attempt < MAX_NANOID_RETRIES - 1) {
        continue;
      }
      throw error;
    }
  }

  throw new ConflictError("Could not allocate a unique short URL, please retry");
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
  return saveWithUniqueSlug({ url, slug });
};

export const createShortUrlWithUser = async (url, userId, slug = null, expiresAt = null) => {
  const validExpiresAt = parseExpiresAt(expiresAt);
  return saveWithUniqueSlug({ url, userId, slug, expiresAt: validExpiresAt });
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

  const existing = await findUrlByIdAndUser(id, userId);
  if (!existing) {
    throw new NotFoundError("Short URL not found");
  }

  let updated = await updateUrlById(id, userId, updates, existing.short);
  let replacedSlug = existing.short;

  if (!updated) {
    const latest = await findUrlByIdAndUser(id, userId);
    if (!latest) {
      throw new NotFoundError("Short URL not found");
    }
    replacedSlug = latest.short;
    updated = await updateUrlById(id, userId, updates, latest.short);
    if (!updated) {
      const stillExists = await findUrlByIdAndUser(id, userId);
      if (!stillExists) {
        throw new NotFoundError("Short URL not found");
      }
      throw new ConflictError("Short URL was modified concurrently, please retry");
    }
  }

  await invalidateShortUrlCache(replacedSlug, updated.short);
  return updated;
};
