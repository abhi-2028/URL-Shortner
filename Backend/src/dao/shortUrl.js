import urlSchema from "./../models/shortUrl.model.js";
import { ConflictError } from "../utils/errorHandler.js";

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

export const getUrlsByUserId = async (userId) => {
  return await urlSchema.find({ user: userId }).sort({ createdAt: -1 });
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
