import dotenv from "dotenv";
import express from "express";
import connectDB from "./src/config/db.config.js";
import shortUrlRoutes from "./src/routes/shortUrl.routes.js";
import userUrlsRoutes from "./src/routes/userUrls.routes.js";
import authRoutes from "./src/routes/auth.routes.js";
import { errorHandler } from "./src/utils/errorHandler.js";
import { redirectFromShortUrl } from "./src/controller/shortUrl.controller.js";
import cors from "cors";
import cookieParser from "cookie-parser";
import {attachUser} from "./src/utils/attachUser.js";

dotenv.config();

const app = express();
app.set("trust proxy", 1);

app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true,
  }),
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(attachUser);

app.use("/api/auth", authRoutes);
app.use("/api/create", shortUrlRoutes);
app.use("/api/urls", userUrlsRoutes);
app.get("/:id", redirectFromShortUrl);

app.use(errorHandler);

const startServer = async () => {
  try {
    await connectDB();

    const PORT = process.env.PORT || 3000;

    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Database connection failed:", error);
    process.exit(1);
  }
};

startServer();