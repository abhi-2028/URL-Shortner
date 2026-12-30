import dotenv from "dotenv";

// Load .env before any config or route modules evaluate process.env at import time.
dotenv.config();

export const validateEnv = ({ requireMongo = false } = {}) => {
  const missing = [];

  if (!process.env.JWT_SECRET || !process.env.JWT_SECRET.trim()) {
    missing.push("JWT_SECRET");
  }

  if (requireMongo && (!process.env.MONGO_URI || !process.env.MONGO_URI.trim())) {
    missing.push("MONGO_URI");
  }

  if (missing.length > 0) {
    throw new Error(`Missing required environment variable(s): ${missing.join(", ")}`);
  }
};
