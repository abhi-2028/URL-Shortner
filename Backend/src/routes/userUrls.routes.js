import express from "express";
import { getAllUserUrls } from "../controller/shortUrl.controller.js";
import { authMiddleware } from "../middleware/auth.middleware.js";

const router = express.Router();

router.get("/", authMiddleware, getAllUserUrls);

export default router;
