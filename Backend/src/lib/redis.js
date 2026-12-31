import "../config/env.js";
import { Redis } from "@upstash/redis";

const hasUpstashConfig = Boolean(
  process.env.UPSTASH_REDIS_REST_URL?.trim() &&
    process.env.UPSTASH_REDIS_REST_TOKEN?.trim(),
);

// Uses UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN from the environment.
// Remains null when unset so the app can run without Upstash REST credentials.
export const upstashRedis = hasUpstashConfig ? Redis.fromEnv() : null;

export default upstashRedis;
