import { z } from "zod";
import mongoose from "mongoose";

const MAX_PAGE = 1000;
const MAX_LIMIT = 50;

const parseStrictDateString = (value) => {
  if (value === null || value === undefined || value === "") {
    return null;
  }
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? undefined : value;
};

const optionalPositiveInt = (fallback, max) =>
  z.preprocess(
    (val) => {
      if (val === undefined || val === null || val === "") {
        return fallback;
      }
      if (typeof val === "number") {
        return val;
      }
      if (typeof val === "string" && /^\d+$/.test(val.trim())) {
        return Number(val.trim());
      }
      return val;
    },
    z
      .number({ message: "Must be a positive integer" })
      .int("Must be a whole integer")
      .min(1, "Must be at least 1")
      .max(max, `Must be at most ${max}`),
  );

export const registerSchema = z.object({
  name: z.string({ message: "Name is required" }).trim().min(1, "Name is required").max(100),
  email: z.string({ message: "Email is required" }).trim().email("Valid email is required").max(254),
  password: z
    .string({ message: "Password is required" })
    .min(6, "Password must be at least 6 characters")
    .max(128, "Password must be 128 characters or fewer"),
});

export const loginSchema = z.object({
  email: z.string({ message: "Email is required" }).trim().email("Valid email is required").max(254),
  password: z
    .string({ message: "Password is required" })
    .min(1, "Password is required")
    .max(128, "Password must be 128 characters or fewer"),
});

const expiresAtSchema = z
  .union([z.string(), z.null()])
  .optional()
  .refine((val) => val === undefined || parseStrictDateString(val) !== undefined, {
    message: "Invalid expiration date",
  });

export const createShortUrlSchema = z.object({
  url: z
    .string({ message: "URL is required" })
    .trim()
    .min(1, "URL is required")
    .max(2048, "URL must be 2048 characters or fewer"),
  slug: z.union([z.string().max(40, "Slug must be 40 characters or fewer"), z.null()]).optional(),
  expiresAt: expiresAtSchema,
});

export const updateShortUrlSchema = z
  .object({
    url: z.string().trim().min(1, "URL cannot be empty").max(2048).optional(),
    slug: z.string().trim().min(1, "Short slug cannot be empty").max(40).optional(),
    expiresAt: expiresAtSchema,
    isActive: z.boolean({ message: "isActive boolean is required" }).optional(),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: "No valid fields provided for update",
  });

export const objectIdParamSchema = z.object({
  id: z.string().refine((val) => mongoose.isObjectIdOrHexString(val), {
    message: "Invalid short URL ID",
  }),
});

export const listUserUrlsQuerySchema = z.object({
  search: z.preprocess(
    (val) => (typeof val === "string" ? val.trim() : ""),
    z.string().max(200, "Search query is too long"),
  ),
  status: z.preprocess(
    (val) => (val === undefined || val === "" ? "all" : val),
    z.enum(["all", "active", "paused", "expired"], {
      message: "Invalid status filter",
    }),
  ),
  sort: z.preprocess(
    (val) => (val === undefined || val === "" ? "newest" : val),
    z.enum(["newest", "oldest", "clicks"], {
      message: "Invalid sort option",
    }),
  ),
  page: optionalPositiveInt(1, MAX_PAGE),
  limit: optionalPositiveInt(5, MAX_LIMIT),
});
