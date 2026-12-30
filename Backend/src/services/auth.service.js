import crypto from "node:crypto";
import { findUserByEmail, findUserById, createUser } from "../dao/user.dao.js";
import {
  createRefreshToken,
  findRefreshTokenByHash,
  revokeRefreshTokenFamily,
  rotateRefreshToken,
} from "../dao/refreshToken.dao.js";
import { REFRESH_TOKEN_MAX_AGE_MS } from "../config/config.js";
import { ConflictError, UnauthorizedError } from "../utils/errorHandler.js";
import {
  hashToken,
  normalizeEmail,
  signRefreshToken,
  signToken,
  verifyRefreshToken,
} from "../utils/helper.js";
import { hashPassword, comparePassword } from "../utils/password.js";

const issueAuthTokens = async (user, familyId = crypto.randomUUID()) => {
  const accessToken = signToken({ id: user._id, email: user.email });
  const refreshToken = signRefreshToken({ id: user._id, familyId });
  await createRefreshToken({
    userId: user._id,
    tokenHash: hashToken(refreshToken),
    familyId,
    expiresAt: new Date(Date.now() + REFRESH_TOKEN_MAX_AGE_MS),
  });
  return { token: accessToken, refreshToken, user };
};

export const registerUserService = async (name, email, password) => {
  const normalizedEmail = normalizeEmail(email);
  const user = await findUserByEmail(normalizedEmail);
  if (user) {
    throw new ConflictError("User already exists");
  }
  const hashedPassword = await hashPassword(password);
  const newUser = await createUser(name, normalizedEmail, hashedPassword);
  return issueAuthTokens(newUser);
};

export const loginUserService = async (email, password) => {
  const normalizedEmail = normalizeEmail(email);
  const user = await findUserByEmail(normalizedEmail);
  if (!user) {
    throw new UnauthorizedError("Invalid credentials");
  }
  const isPasswordValid = await comparePassword(password, user.password);
  if (!isPasswordValid) {
    throw new UnauthorizedError("Invalid credentials");
  }
  return issueAuthTokens(user);
};

export const refreshAuthSessionService = async (rawRefreshToken) => {
  if (typeof rawRefreshToken !== "string" || !rawRefreshToken) {
    throw new UnauthorizedError("Refresh token is missing");
  }

  let decoded;
  try {
    decoded = verifyRefreshToken(rawRefreshToken);
  } catch {
    throw new UnauthorizedError("Invalid or expired refresh token");
  }

  const user = await findUserById(decoded.id);
  if (!user) {
    throw new UnauthorizedError("Invalid refresh token");
  }

  const currentHash = hashToken(rawRefreshToken);
  const nextRefreshToken = signRefreshToken({ id: user._id, familyId: decoded.familyId });
  const nextHash = hashToken(nextRefreshToken);

  const rotated = await rotateRefreshToken({
    tokenHash: currentHash,
    replacedByTokenHash: nextHash,
  });

  if (!rotated) {
    const existing = await findRefreshTokenByHash(currentHash);
    if (existing) {
      // Reuse of a previously rotated or revoked token invalidates the entire session family.
      await revokeRefreshTokenFamily(existing.familyId);
    }
    throw new UnauthorizedError("Invalid or reused refresh token");
  }

  if (rotated.expiresAt <= new Date()) {
    await revokeRefreshTokenFamily(rotated.familyId);
    throw new UnauthorizedError("Refresh token expired");
  }

  await createRefreshToken({
    userId: user._id,
    tokenHash: nextHash,
    familyId: rotated.familyId,
    expiresAt: new Date(Date.now() + REFRESH_TOKEN_MAX_AGE_MS),
  });

  const accessToken = signToken({ id: user._id, email: user.email });
  return { token: accessToken, refreshToken: nextRefreshToken, user };
};

export const logoutUserService = async (rawRefreshToken) => {
  if (typeof rawRefreshToken !== "string" || !rawRefreshToken) {
    return;
  }

  const existing = await findRefreshTokenByHash(hashToken(rawRefreshToken));
  if (existing) {
    await revokeRefreshTokenFamily(existing.familyId);
  }
};
