import crypto from "node:crypto";
import { findUserByEmail, findUserById, createUser } from "../dao/user.dao.js";
import {
  createRefreshToken,
  findRefreshTokenByHash,
  restoreRotatedRefreshToken,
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

const inFlightRefreshes = new Map();

const classifyRefreshTokenRecord = (record, now = new Date()) => {
  if (!record) return "missing";
  if (record.expiresAt <= now) return "expired";
  if (record.revokedAt) {
    return record.replacedByTokenHash ? "reused" : "revoked";
  }
  return "active";
};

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

const executeRefreshRotation = async (rawRefreshToken, currentHash) => {
  let decoded;
  try {
    decoded = verifyRefreshToken(rawRefreshToken);
  } catch {
    throw new UnauthorizedError("Invalid or expired refresh token");
  }

  const user = await findUserById(decoded.id);
  if (!user) {
    await revokeRefreshTokenFamily(decoded.familyId);
    console.warn("Security event: refresh attempted for missing user", {
      event: "refresh_token_user_missing",
      familyId: decoded.familyId,
    });
    throw new UnauthorizedError("Invalid refresh token");
  }

  const now = new Date();
  const nextRefreshToken = signRefreshToken({ id: user._id, familyId: decoded.familyId });
  const nextHash = hashToken(nextRefreshToken);

  const rotated = await rotateRefreshToken({
    tokenHash: currentHash,
    replacedByTokenHash: nextHash,
    revokedAt: now,
    now,
  });

  if (!rotated) {
    const existing = await findRefreshTokenByHash(currentHash);
    const state = classifyRefreshTokenRecord(existing, now);

    if (state === "expired") {
      await revokeRefreshTokenFamily(existing.familyId);
      throw new UnauthorizedError("Refresh token expired");
    }

    if (state === "reused") {
      await revokeRefreshTokenFamily(existing.familyId);
      console.warn("Security event: refresh token reuse detected", {
        event: "refresh_token_reuse_detected",
        userId: String(existing.userId),
        familyId: existing.familyId,
      });
      throw new UnauthorizedError("Invalid or reused refresh token");
    }

    if (state === "revoked") {
      throw new UnauthorizedError("Refresh token has been revoked");
    }

    throw new UnauthorizedError("Invalid or reused refresh token");
  }

  try {
    await createRefreshToken({
      userId: user._id,
      tokenHash: nextHash,
      familyId: rotated.familyId,
      expiresAt: new Date(Date.now() + REFRESH_TOKEN_MAX_AGE_MS),
    });
  } catch (createError) {
    try {
      await restoreRotatedRefreshToken({
        tokenHash: currentHash,
        revokedAt: now,
        replacedByTokenHash: nextHash,
      });
    } catch (rollbackError) {
      console.error("Failed to roll back rotated refresh token after insert error:", rollbackError);
    }
    throw createError;
  }

  const accessToken = signToken({ id: user._id, email: user.email });
  return { token: accessToken, refreshToken: nextRefreshToken, user };
};

export const refreshAuthSessionService = async (rawRefreshToken) => {
  if (typeof rawRefreshToken !== "string" || !rawRefreshToken) {
    throw new UnauthorizedError("Refresh token is missing");
  }

  const currentHash = hashToken(rawRefreshToken);
  if (inFlightRefreshes.has(currentHash)) {
    return inFlightRefreshes.get(currentHash);
  }

  const rotationPromise = executeRefreshRotation(rawRefreshToken, currentHash).finally(() => {
    inFlightRefreshes.delete(currentHash);
  });

  inFlightRefreshes.set(currentHash, rotationPromise);
  return rotationPromise;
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
