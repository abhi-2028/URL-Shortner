import express from "express";
import {
  deleteShortUrl,
  getAllUserUrls,
  updateShortUrl,
} from "../controller/shortUrl.controller.js";
import { authMiddleware } from "../middleware/auth.middleware.js";
import { validateRequest } from "../middleware/validate.middleware.js";
import {
  listUserUrlsQuerySchema,
  objectIdParamSchema,
  updateShortUrlSchema,
} from "../validators/schemas.js";

const router = express.Router();

router.get("/", authMiddleware, validateRequest({ query: listUserUrlsQuerySchema }), getAllUserUrls);
router.patch(
  "/:id",
  authMiddleware,
  validateRequest({ params: objectIdParamSchema, body: updateShortUrlSchema }),
  updateShortUrl,
);
router.delete(
  "/:id",
  authMiddleware,
  validateRequest({ params: objectIdParamSchema }),
  deleteShortUrl,
);

export default router;
