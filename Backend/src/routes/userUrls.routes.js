import express from "express";
import { deleteShortUrl, getAllUserUrls } from "../controller/shortUrl.controller.js";
import { authMiddleware } from "../middleware/auth.middleware.js";

const router = express.Router();

router.get("/", authMiddleware, getAllUserUrls);
router.delete("/:id", authMiddleware, deleteShortUrl);

export default router;
