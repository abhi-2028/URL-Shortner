import { createShortUrlWithoutUser, createShortUrlWithUser } from "../services/shortUrl.service.js";
import { getShortUrl, getUrlsByUserId } from "../dao/shortUrl.js";
import wrapAsync from "../utils/tryCatchWrapper.js";
import { BadRequestError, NotFoundError } from "../utils/errorHandler.js";

const getAppUrl = () => (process.env.APP_URL || "http://localhost:3000").replace(/\/+$/, "");

export const createShortUrl = wrapAsync(async (req, res) => {
  const data = req.body;

  if (!data?.url || typeof data.url !== "string") {
    throw new BadRequestError("URL is required");
  }

  let parsed;
  try {
    parsed = new URL(data.url.trim());
  } catch {
    throw new BadRequestError("Invalid URL format");
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new BadRequestError("Only http and https URLs are allowed");
  }

  const normalizedUrl = parsed.toString();
  const shortUrl = req.user
    ? await createShortUrlWithUser(normalizedUrl, req.user._id, data.slug)
    : await createShortUrlWithoutUser(normalizedUrl);

  res.status(201).json({ url: `${getAppUrl()}/${shortUrl}` });
});

export const redirectFromShortUrl = wrapAsync(async (req, res) => {
  const { id } = req.params;
  const shortUrl = await getShortUrl(id);
  if (shortUrl) {
    res.redirect(shortUrl.full);
  } else {
    throw new NotFoundError("Short URL not found");
  }
});

export const createCustomShortUrl = wrapAsync(async (req, res) => {
  const { url, slug } = req.body;
  const shortUrl = req.user
    ? await createShortUrlWithUser(url, req.user._id, slug)
    : await createShortUrlWithoutUser(url, slug);
  res.status(201).json({ url: `${getAppUrl()}/${shortUrl}` });
});

export const getAllUserUrls = wrapAsync(async (req, res) => {
  const appUrl = getAppUrl();
  const docs = await getUrlsByUserId(req.user._id);
  const urls = docs.map((item) => ({
    id: item._id,
    full: item.full,
    short: item.short,
    shortUrl: `${appUrl}/${item.short}`,
    clicks: item.clicks,
    createdAt: item.createdAt,
  }));
  res.status(200).json({ urls });
});
