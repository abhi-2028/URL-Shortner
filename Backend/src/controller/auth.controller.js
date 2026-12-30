import wrapAsync from "../utils/tryCatchWrapper.js";
import {
  registerUserService,
  loginUserService,
  refreshAuthSessionService,
  logoutUserService,
} from "../services/auth.service.js";
import { cookieOptions, refreshCookieOptions } from "../config/config.js";
import { BadRequestError, UnauthorizedError } from "../utils/errorHandler.js";

const formatAuthUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
});

const setAuthCookies = (res, accessToken, refreshToken) => {
  res.cookie("accessToken", accessToken, cookieOptions);
  res.cookie("refreshToken", refreshToken, refreshCookieOptions);
};

const clearAuthCookies = (res) => {
  const { maxAge: _accessMaxAge, ...accessClearOptions } = cookieOptions;
  const { maxAge: _refreshMaxAge, ...refreshClearOptions } = refreshCookieOptions;
  res.clearCookie("accessToken", accessClearOptions);
  res.clearCookie("refreshToken", refreshClearOptions);
};

export const registerUser = wrapAsync(async (req, res) => {
  const { name, email, password } = req.body || {};

  if (
    typeof name !== "string" || !name.trim() ||
    typeof email !== "string" || !email.trim() ||
    typeof password !== "string" || !password
  ) {
    throw new BadRequestError("Name, email, and password are required");
  }

  const { token, refreshToken, user } = await registerUserService(
    name.trim(),
    email.trim(),
    password,
  );

  req.user = user;
  setAuthCookies(res, token, refreshToken);
  res.status(201).json({
    message: "User registered successfully",
    user: formatAuthUser(user),
  });
});

export const loginUser = wrapAsync(async (req, res) => {
  const { email, password } = req.body || {};

  if (
    typeof email !== "string" || !email.trim() ||
    typeof password !== "string" || !password
  ) {
    throw new BadRequestError("Email and password are required");
  }

  const { token, refreshToken, user } = await loginUserService(email.trim(), password);

  req.user = user;
  setAuthCookies(res, token, refreshToken);
  res.status(200).json({
    message: "User logged in successfully",
    user: formatAuthUser(user),
  });
});

export const refreshSession = wrapAsync(async (req, res) => {
  try {
    const { token, refreshToken, user } = await refreshAuthSessionService(
      req.cookies?.refreshToken,
    );

    req.user = user;
    setAuthCookies(res, token, refreshToken);
    res.status(200).json({
      message: "Session refreshed successfully",
      user: formatAuthUser(user),
    });
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      clearAuthCookies(res);
    }
    throw error;
  }
});

export const logoutUser = wrapAsync(async (req, res) => {
  try {
    await logoutUserService(req.cookies?.refreshToken);
  } catch (error) {
    console.error("Failed to revoke refresh token on logout:", error);
  } finally {
    clearAuthCookies(res);
  }

  res.status(200).json({ message: "User logged out successfully" });
});

export const getCurrentUser = wrapAsync(async (req, res) => {
  if (!req.user) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  res.status(200).json({
    message: "Current user fetched successfully",
    user: formatAuthUser(req.user),
  });
});
