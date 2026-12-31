import {
  createShortUrlWithoutUser,
  createShortUrlWithUser,
  updateUserShortUrl,
  validateHttpUrl,
} from "../services/shortUrl.service.js";
import {
  getAllPendingClicksMap,
  invalidateShortUrlCache,
  readWithPendingClickConsistency,
  resolveRedirectUrl,
} from "../services/redirectCache.service.js";
import {
  deleteAndReturnUrlById,
  findUrlByIdAndUser,
  getUrlsByUserId,
} from "../dao/shortUrl.js";
import wrapAsync from "../utils/tryCatchWrapper.js";
import { BadRequestError, NotFoundError } from "../utils/errorHandler.js";
import mongoose from "mongoose";

const getAppUrl = () => (process.env.APP_URL || "http://localhost:3000").replace(/\/+$/, "");
const getFrontendUrl = () =>
  (process.env.FRONTEND_URL || "http://localhost:5173").replace(/\/+$/, "");

const formatUrlDoc = (item, appUrl, pendingClicks = 0) => ({
  id: item._id,
  full: item.full,
  short: item.short,
  shortUrl: `${appUrl}/${item.short}`,
  clicks: item.clicks + pendingClicks,
  isActive: item.isActive ?? true,
  expiresAt: item.expiresAt ?? null,
  createdAt: item.createdAt,
});

const getOwnPendingClicks = (pendingMap, id) => {
  const key = String(id);
  return pendingMap && Object.hasOwn(pendingMap, key) ? pendingMap[key] : 0;
};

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
  const shortUrl = await resolveRedirectUrl(id);
  if (shortUrl) {
    res.redirect(shortUrl.full);
  } else {
    res.redirect(302, `${getFrontendUrl()}/not-found`);
  }
});

export const getAllUserUrls = wrapAsync(async (req, res) => {
  const appUrl = getAppUrl();
  const {
    search = "",
    status = "all",
    sort = "newest",
    page = 1,
    limit = 5,
  } = req.validatedQuery || req.query;

  const { result, pendingMap } = await readWithPendingClickConsistency(
    async () => {
      const pendingClicksMap = sort === "clicks" ? await getAllPendingClicksMap() : null;
      return getUrlsByUserId(req.user._id, {
        search,
        status,
        sort,
        page,
        limit,
        pendingClicksMap,
      });
    },
    (resData) => resData.urls.map((item) => item._id),
  );

  const urls = result.urls.map((item) =>
    formatUrlDoc(item, appUrl, getOwnPendingClicks(pendingMap, item._id)),
  );
  res.status(200).json({ urls, pagination: result.pagination });
});

export const updateShortUrl = wrapAsync(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isObjectIdOrHexString(id)) {
    throw new BadRequestError("Invalid short URL ID");
  }

  const updated = await updateUserShortUrl(id, req.user._id, req.body);
  const { result: latestDoc, pendingMap } = await readWithPendingClickConsistency(
    () => findUrlByIdAndUser(updated._id, req.user._id),
    (doc) => (doc ? [doc._id] : []),
  );
  const docForResponse = latestDoc || updated;
  res.status(200).json({
    message: "Short URL updated successfully",
    url: formatUrlDoc(
      docForResponse,
      getAppUrl(),
      getOwnPendingClicks(pendingMap, docForResponse._id),
    ),
  });
});

export const deleteShortUrl = wrapAsync(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isObjectIdOrHexString(id)) {
    throw new BadRequestError("Invalid short URL ID");
  }

  const deleted = await deleteAndReturnUrlById(id, req.user._id);
  if (!deleted) {
    throw new NotFoundError("Short URL not found");
  }

  await invalidateShortUrlCache(deleted.short);
  res.status(200).json({ message: "Short URL deleted successfully" });
});
