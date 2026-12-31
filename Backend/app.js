import { validateEnv } from "./src/config/env.js";
import express from "express";
import helmet from "helmet";
import connectDB from "./src/config/db.config.js";
import { closeRedis, connectRedis } from "./src/config/redis.js";
import {
  flushPendingClicks,
  startClickFlushScheduler,
  stopClickFlushScheduler,
} from "./src/services/redirectCache.service.js";
import shortUrlRoutes from "./src/routes/shortUrl.routes.js";
import userUrlsRoutes from "./src/routes/userUrls.routes.js";
import authRoutes from "./src/routes/auth.routes.js";
import { errorHandler } from "./src/utils/errorHandler.js";
import { redirectFromShortUrl } from "./src/controller/shortUrl.controller.js";
import cors from "cors";
import cookieParser from "cookie-parser";
import mongoose from "mongoose";
import path from "node:path";
import { fileURLToPath } from "node:url";

validateEnv();

const app = express();
app.set("trust proxy", 1);
app.use(helmet());

const frontendOrigin = (process.env.FRONTEND_URL || "http://localhost:5173").replace(/\/+$/, "");

app.use(
  cors({
    origin: frontendOrigin,
    credentials: true,
  }),
);
app.use(express.json({ limit: "10kb"}));
app.use(express.urlencoded({ extended: true, limit: "10kb" }));
app.use(cookieParser());

app.use("/api/auth", authRoutes);
app.use("/api/create", shortUrlRoutes);
app.use("/api/urls", userUrlsRoutes);
app.get("/health", (req, res) => res.status(200).json({ status: "ok" }));
app.get("/:id", redirectFromShortUrl);

app.use(errorHandler);

const startServer = async () => {
  try {
    validateEnv({ requireMongo: true });
    await connectDB();
    await connectRedis();
    startClickFlushScheduler();

    const PORT = process.env.PORT || 3000;

    const server = app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });

    let isShuttingDown = false;
    const shutdown = (signal) => {
      if (isShuttingDown) return;
      isShuttingDown = true;
      console.log(`${signal} received. Closing server...`);

      server.close(async () => {
        try {
          stopClickFlushScheduler();
          await flushPendingClicks();
          await closeRedis();
          await mongoose.connection.close();
          console.log("MongoDB connection closed.");
          process.exit(0);
        } catch (error) {
          console.error("Error during graceful shutdown:", error);
          process.exit(1);
        }
      });

      setTimeout(() => {
        console.error("Forced shutdown after timeout.");
        process.exit(1);
      }, 10000).unref();
    }

    process.on("SIGINT", () => shutdown("SIGINT"));
    process.on("SIGTERM", () => shutdown("SIGTERM"));
  } catch (error) {
    console.error("Database connection failed:", error);
    process.exit(1);
  }
};

export default app;

const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectRun) {
  startServer();
}