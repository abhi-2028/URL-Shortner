import User from "../models/user.model.js";
import { normalizeEmail } from "../utils/helper.js";

export const findUserByEmail = async (email) => {
  const trimmed = typeof email === "string" ? email.trim() : "";
  const normalized = normalizeEmail(trimmed);
  if (!normalized) {
    return null;
  }

  // Match normalized lowercase first while preserving lookup for legacy mixed-case accounts.
  if (trimmed !== normalized) {
    return User.findOne({ email: { $in: [normalized, trimmed] } });
  }
  return User.findOne({ email: normalized });
};

export const findUserById = async (id) => {
  return User.findById(id).select("-password");
};

export const createUser = async (name, email, password) => {
  const normalizedEmail = normalizeEmail(email);
  const newUser = new User({ name, email: normalizedEmail, password });
  return newUser.save();
};
