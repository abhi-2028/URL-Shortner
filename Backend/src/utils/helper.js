import crypto from "node:crypto";
import { nanoid } from "nanoid";
import jsonwebtoken from "jsonwebtoken";
import { ACCESS_TOKEN_EXPIRES_IN, REFRESH_TOKEN_EXPIRES_IN } from "../config/config.js";

const getAccessSecret = () => process.env.JWT_SECRET;
const getRefreshSecret = () => process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET;

export const generateNanoId = async (length = 7) => {
  return nanoid(length);
};

export const normalizeEmail = (email) => {
  return typeof email === "string" ? email.trim().toLowerCase() : "";
};

export const hashToken = (token) => {
  return crypto.createHash("sha256").update(token).digest("hex");
};

export const signToken = (payload) => {
  return jsonwebtoken.sign({ ...payload, type: "access" }, getAccessSecret(), {
    expiresIn: ACCESS_TOKEN_EXPIRES_IN,
  });
};

export const verifyToken = (token) => {
  const decoded = jsonwebtoken.verify(token, getAccessSecret());
  if (decoded?.type && decoded.type !== "access") {
    throw new jsonwebtoken.JsonWebTokenError("Invalid token type");
  }
  return decoded.id;
};

export const signRefreshToken = ({ id, familyId }) => {
  return jsonwebtoken.sign(
    {
      id: String(id),
      familyId,
      jti: crypto.randomUUID(),
      type: "refresh",
    },
    getRefreshSecret(),
    { expiresIn: REFRESH_TOKEN_EXPIRES_IN },
  );
};

export const verifyRefreshToken = (token) => {
  const decoded = jsonwebtoken.verify(token, getRefreshSecret());
  if (decoded?.type !== "refresh" || !decoded?.id || !decoded?.familyId) {
    throw new jsonwebtoken.JsonWebTokenError("Invalid refresh token");
  }
  return {
    id: decoded.id,
    familyId: decoded.familyId,
    jti: decoded.jti,
  };
};
