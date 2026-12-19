import { createShortUrlWithoutUser, createShortUrlWithUser } from "../services/shortUrl.service.js";
import { getShortUrl, getUrlsByUserId } from "../dao/shortUrl.js";
import wrapAsync from "../utils/tryCatchWrapper.js";

export const createShortUrl = wrapAsync(async (req, res, next) => {
  const data = req.body;
  let shortUrl;
  if(req.user) {
    shortUrl = await createShortUrlWithUser(data.url, req.user._id, data.slug);
  }else {
    shortUrl = await createShortUrlWithoutUser(data.url);
  }
  res.status(201).json({ url: process.env.APP_URL + "/" + shortUrl });
});

export const redirectFromShortUrl = wrapAsync(async (req, res) => {
  const { id } = req.params;
  const shortUrl = await getShortUrl(id);
  if (shortUrl) {
    res.redirect(shortUrl.full);
  } else {
    throw new Error("Short URL not found");
  }
});

export const createCustomShortUrl = wrapAsync(async (req, res) => {
  const { url, slug } = req.body;
  const shortUrl = req.user
    ? await createShortUrlWithUser(url, req.user._id, slug)
    : await createShortUrlWithoutUser(url, slug);
  res.status(201).json({ url: process.env.APP_URL + "/" + shortUrl });
});

export const getAllUserUrls = wrapAsync(async (req, res) => {
  const docs = await getUrlsByUserId(req.user._id);
  const urls = docs.map((item) => ({
    id: item._id,
    full: item.full,
    short: item.short,
    shortUrl: `${process.env.APP_URL}/${item.short}`,
    clicks: item.clicks,
    createdAt: item.createdAt,
  }));
  res.status(200).json({ urls });
});
