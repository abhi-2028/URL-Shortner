import urlSchema from "./../models/shortUrl.model.js";
import { ConflictError } from "../utils/errorHandler.js";

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const SORT_OPTIONS = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  clicks: { clicks: -1, createdAt: -1 },
};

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
    throw error;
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

export const findUrlByIdAndUser = async (id, userId) => {
  return await urlSchema.findOne({ _id: id, user: userId });
};

export const bulkIncrementClicks = async (entries) => {
  if (!Array.isArray(entries) || entries.length === 0) {
    return;
  }

  const operations = entries.map(({ slug, count }) => ({
    updateOne: {
      filter: { short: slug },
      update: { $inc: { clicks: count } },
    },
  }));

  await urlSchema.bulkWrite(operations, { ordered: false });
};

export const getUrlsByUserId = async (
  userId,
  { search = "", status = "all", sort = "newest", page = 1, limit = 5 } = {},
) => {
  const andConditions = [{ user: userId }];
  const trimmedSearch = typeof search === "string" ? search.trim() : "";

  if (trimmedSearch) {
    const regex = new RegExp(escapeRegex(trimmedSearch), "i");
    andConditions.push({ $or: [{ full: regex }, { short: regex }] });
  }

  const now = new Date();
  if (status === "active") {
    andConditions.push({ isActive: { $ne: false } });
    andConditions.push({
      $or: [{ expiresAt: null }, { expiresAt: { $exists: false } }, { expiresAt: { $gt: now } }],
    });
  } else if (status === "paused") {
    andConditions.push({ isActive: false });
    andConditions.push({
      $or: [{ expiresAt: null }, { expiresAt: { $exists: false } }, { expiresAt: { $gt: now } }],
    });
  } else if (status === "expired") {
    andConditions.push({ expiresAt: { $ne: null, $lte: now } });
  }

  const filter = andConditions.length === 1 ? andConditions[0] : { $and: andConditions };
  const sortOrder = SORT_OPTIONS[sort] || SORT_OPTIONS.newest;
  const safePage = Math.min(1000, Math.max(1, Number.parseInt(page, 10) || 1));
  const safeLimit = Math.min(50, Math.max(1, Number.parseInt(limit, 10) || 5));
  const skip = (safePage - 1) * safeLimit;

  const [urls, total] = await Promise.all([
    urlSchema.find(filter).sort(sortOrder).skip(skip).limit(safeLimit),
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
    throw error;
  }
};

export const deleteAndReturnUrlById = async (id, userId) => {
  return urlSchema.findOneAndDelete({ _id: id, user: userId });
};

export const deleteUrlById = async (id, userId) => {
  const deleted = await deleteAndReturnUrlById(id, userId);
  return Boolean(deleted);
};
