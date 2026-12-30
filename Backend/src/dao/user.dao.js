import User from "../models/user.model.js";
import { normalizeEmail } from "../utils/helper.js";

export const findUserByEmail = async (email) => {
  const trimmed = typeof email === "string" ? email.trim() : "";
  const normalized = normalizeEmail(trimmed);
  if (!normalized) {
    return null;
  }

  const normalizedUser = await User.findOne({ email: normalized });
  if (normalizedUser) {
    return normalizedUser;
  }

  const escapedEmail = normalized.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return User.findOne({ email: new RegExp(`^${escapedEmail}$`, "i") });
};

export const findUserById = async (id) => {
  return User.findById(id).select("-password");
};

export const createUser = async (name, email, password) => {
  const normalizedEmail = normalizeEmail(email);
  const newUser = new User({ name, email: normalizedEmail, password });
  return newUser.save();
};
