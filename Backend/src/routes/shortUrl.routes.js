import express from "express";
import { createShortUrl } from "../controller/shortUrl.controller.js";
import { createUrlLimiter } from "../middleware/rateLimiter.js";
import { validateRequest } from "../middleware/validate.middleware.js";
import { attachUser } from "../utils/attachUser.js";
import { createShortUrlSchema } from "../validators/schemas.js";

const router = express.Router();

router.post(
  "/",
  createUrlLimiter,
  attachUser,
  validateRequest({ body: createShortUrlSchema }),
  createShortUrl,
);

export default router;
