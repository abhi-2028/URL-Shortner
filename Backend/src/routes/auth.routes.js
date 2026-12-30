import express from "express";
import {
  registerUser,
  loginUser,
  refreshSession,
  logoutUser,
  getCurrentUser,
} from "../controller/auth.controller.js";
import { authMiddleware } from "../middleware/auth.middleware.js";
import { authLimiter, refreshLimiter } from "../middleware/rateLimiter.js";
import { validateRequest } from "../middleware/validate.middleware.js";
import { loginSchema, registerSchema } from "../validators/schemas.js";

const router = express.Router();

router.post("/register", authLimiter, validateRequest({ body: registerSchema }), registerUser);
router.post("/login", authLimiter, validateRequest({ body: loginSchema }), loginUser);
router.post("/refresh", refreshLimiter, refreshSession);
router.post("/logout", logoutUser);
router.get("/me", authMiddleware, getCurrentUser);

export default router;
