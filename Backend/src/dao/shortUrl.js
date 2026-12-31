import mongoose from "mongoose";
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
    return { submittedEntries: [] };
  }

  const submittedEntries = entries.filter(({ id, count }) => {
    return mongoose.isObjectIdOrHexString(id) && Number.isFinite(count) && count > 0;
  });
  if (submittedEntries.length === 0) {
    return { submittedEntries: [] };
  }

  const operations = submittedEntries.map(({ id, count }) => ({
    updateOne: {
      filter: { _id: new mongoose.Types.ObjectId(id) },
      update: { $inc: { clicks: count } },
    },
  }));

  try {
    await urlSchema.bulkWrite(operations, { ordered: false });
    return { submittedEntries };
  } catch (error) {
    if (error && typeof error === "object") {
      error.submittedEntries = submittedEntries;
    }
    throw error;
  }
};

export const getUrlsByUserId = async (
  userId,
  {
    search = "",
    status = "all",
    sort = "newest",
    page = 1,
    limit = 5,
    pendingClicksMap = null,
  } = {},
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

  const hasPendingForClickSort =
    sort === "clicks" && pendingClicksMap && Object.keys(pendingClicksMap).length > 0;

  if (hasPendingForClickSort) {
    const allDocs = await urlSchema.find(filter);
    allDocs.sort((a, b) => {
      const aId = String(a._id);
      const bId = String(b._id);
      const aPending = Object.hasOwn(pendingClicksMap, aId) ? pendingClicksMap[aId] : 0;
      const bPending = Object.hasOwn(pendingClicksMap, bId) ? pendingClicksMap[bId] : 0;
      const clickDiff = b.clicks + bPending - (a.clicks + aPending);
      if (clickDiff !== 0) return clickDiff;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

    const total = allDocs.length;
    const urls = allDocs.slice(skip, skip + safeLimit);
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
  }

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

export const updateUrlById = async (id, userId, updates, expectedShort = null) => {
  const filter = { _id: id, user: userId };
  if (expectedShort !== null) {
    filter.short = expectedShort;
  }

  try {
    return await urlSchema.findOneAndUpdate(
      filter,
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
