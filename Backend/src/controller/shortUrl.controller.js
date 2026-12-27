import {
  createShortUrlWithoutUser,
  createShortUrlWithUser,
  updateUserShortUrl,
  validateHttpUrl,
} from "../services/shortUrl.service.js";
import { deleteUrlById, getShortUrl, getUrlsByUserId } from "../dao/shortUrl.js";
import wrapAsync from "../utils/tryCatchWrapper.js";
import { BadRequestError, NotFoundError } from "../utils/errorHandler.js";
import mongoose from "mongoose";

const getAppUrl = () => (process.env.APP_URL || "http://localhost:3000").replace(/\/+$/, "");
const getFrontendUrl = () =>
  (process.env.FRONTEND_URL || "http://localhost:5173").replace(/\/+$/, "");

const formatUrlDoc = (item, appUrl) => ({
  id: item._id,
  full: item.full,
  short: item.short,
  shortUrl: `${appUrl}/${item.short}`,
  clicks: item.clicks,
  isActive: item.isActive ?? true,
  expiresAt: item.expiresAt ?? null,
  createdAt: item.createdAt,
});

export const createShortUrl = wrapAsync(async (req, res) => {
  const data = req.body || {};
  const normalizedUrl = validateHttpUrl(data.url);

  const shortUrl = req.user
    ? await createShortUrlWithUser(normalizedUrl, req.user._id, data.slug, data.expiresAt)
    : await createShortUrlWithoutUser(normalizedUrl);

  res.status(201).json({ url: `${getAppUrl()}/${shortUrl}` });
});

export const redirectFromShortUrl = wrapAsync(async (req, res) => {
  const { id } = req.params;
  const shortUrl = await getShortUrl(id);
  if (shortUrl) {
    res.redirect(shortUrl.full);
  } else {
    res.redirect(302, `${getFrontendUrl()}/not-found`);
  }
});

export const createCustomShortUrl = wrapAsync(async (req, res) => {
  const { url, slug, expiresAt } = req.body || {};
  const normalizedUrl = validateHttpUrl(url);
  const shortUrl = req.user
    ? await createShortUrlWithUser(normalizedUrl, req.user._id, slug, expiresAt)
    : await createShortUrlWithoutUser(normalizedUrl, slug);
  res.status(201).json({ url: `${getAppUrl()}/${shortUrl}` });
});

export const getAllUserUrls = wrapAsync(async (req, res) => {
  const appUrl = getAppUrl();
  const { search = "", status = "all", sort = "newest", page = 1, limit = 5 } = req.query;
  const { urls: docs, pagination } = await getUrlsByUserId(req.user._id, {
    search,
    status,
    sort,
    page,
    limit,
  });
  const urls = docs.map((item) => formatUrlDoc(item, appUrl));
  res.status(200).json({ urls, pagination });
});

export const updateShortUrl = wrapAsync(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isObjectIdOrHexString(id)) {
    throw new BadRequestError("Invalid short URL ID");
  }

  const updated = await updateUserShortUrl(id, req.user._id, req.body);
  res.status(200).json({
    message: "Short URL updated successfully",
    url: formatUrlDoc(updated, getAppUrl()),
  });
});

export const deleteShortUrl = wrapAsync(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isObjectIdOrHexString(id)) {
    throw new BadRequestError("Invalid short URL ID");
  }

  const deleted = await deleteUrlById(id, req.user._id);
  if (!deleted) {
    throw new NotFoundError("Short URL not found");
  }

  res.status(200).json({ message: "Short URL deleted successfully" });
});
