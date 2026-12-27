import urlSchema from "./../models/shortUrl.model.js";
import { ConflictError } from "../utils/errorHandler.js";

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const saveShortUrl = async (shortUrl, longUrl, userId, expiresAt = null) => {
  try {
    const newUrl = new urlSchema({
      full: longUrl,
      short: shortUrl,
      expiresAt: expiresAt || null,
    });
    if (userId) {
      newUrl.user = userId;
    }
    await newUrl.save();
  } catch (error) {
    if (error.code === 11000) {
      throw new ConflictError("Short URL already exists");
    }
    throw new Error(error);
  }
};

export const getShortUrl = async (shortUrl) => {
  const now = new Date();
  const url = await urlSchema.findOneAndUpdate(
    {
      short: shortUrl,
      isActive: { $ne: false },
      $or: [
        { expiresAt: null },
        { expiresAt: { $exists: false } },
        { expiresAt: { $gt: now } },
      ],
    },
    { $inc: { clicks: 1 } },
    { returnDocument: "after" },
  );
  return url;
};

export const getCustomShortUrl = async (slug) => {
  return await urlSchema.findOne({ short: slug });
};

export const getUrlsByUserId = async (userId, { search = "", page = 1, limit = 5 } = {}) => {
  const filter = { user: userId };
  const trimmedSearch = typeof search === "string" ? search.trim() : "";

  if (trimmedSearch) {
    const regex = new RegExp(escapeRegex(trimmedSearch), "i");
    filter.$or = [{ full: regex }, { short: regex }];
  }

  const safePage = Math.max(1, Number.parseInt(page, 10) || 1);
  const safeLimit = Math.min(50, Math.max(1, Number.parseInt(limit, 10) || 5));
  const skip = (safePage - 1) * safeLimit;

  const [urls, total] = await Promise.all([
    urlSchema.find(filter).sort({ createdAt: -1 }).skip(skip).limit(safeLimit),
    urlSchema.countDocuments(filter),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / safeLimit));

  return {
    urls,
    pagination: {
      page: safePage,
      limit: safeLimit,
      total,
      totalPages,
    },
  };
};

export const updateUrlById = async (id, userId, updates) => {
  try {
    return await urlSchema.findOneAndUpdate(
      { _id: id, user: userId },
      { $set: updates },
      { returnDocument: "after" },
    );
  } catch (error) {
    if (error.code === 11000) {
      throw new ConflictError("Custom short URL already exists");
    }
    throw new Error(error);
  }
};

export const deleteUrlById = async (id, userId) => {
  const result = await urlSchema.deleteOne({ _id: id, user: userId });
  return result.deletedCount > 0;
};
