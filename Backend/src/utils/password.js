import bcrypt from "bcryptjs";
import crypto from "node:crypto";
import { promisify } from "node:util";

const scryptAsync = promisify(crypto.scrypt);

const SCRYPT_PREFIX = "scrypt";
const SALT_BYTES = 16;
const KEY_LENGTH = 64;
const SCRYPT_OPTIONS = { N: 16384, r: 8, p: 1 };

export const hashPassword = async (plainPassword) => {
  const salt = crypto.randomBytes(SALT_BYTES).toString("hex");
  const derivedKey = await scryptAsync(plainPassword, salt, KEY_LENGTH, SCRYPT_OPTIONS);
  return `${SCRYPT_PREFIX}$${salt}$${derivedKey.toString("hex")}`;
};

export const comparePassword = async (plainPassword, storedHash) => {
  if (!storedHash || typeof storedHash !== "string") {
    return false;
  }

  // Backward compatibility for existing accounts hashed with bcryptjs
  if (/^\$2[aby]\$/.test(storedHash)) {
    return bcrypt.compare(plainPassword, storedHash);
  }

  const [scheme, salt, keyHex] = storedHash.split("$");
  if (scheme !== SCRYPT_PREFIX || !salt || !keyHex) {
    return false;
  }

  const storedKey = Buffer.from(keyHex, "hex");
  const derivedKey = await scryptAsync(plainPassword, salt, storedKey.length, SCRYPT_OPTIONS);

  if (storedKey.length !== derivedKey.length) {
    return false;
  }

  return crypto.timingSafeEqual(storedKey, derivedKey);
};
