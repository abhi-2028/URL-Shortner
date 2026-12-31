import { createClient } from "redis";

let redisClient = null;
let overrideClient = null;
let hasLoggedError = false;

export const isRedisConfigured = () =>
  Boolean(overrideClient || (process.env.REDIS_URL && process.env.REDIS_URL.trim()));

export const getRedisClient = () => {
  if (overrideClient) {
    return overrideClient.isReady === false ? null : overrideClient;
  }
  return redisClient?.isReady ? redisClient : null;
};

export const setRedisClientForTest = (client) => {
  overrideClient = client;
};

export const connectRedis = async () => {
  const url = process.env.REDIS_URL?.trim();
  if (!url) {
    return null;
  }

  if (redisClient?.isReady) {
    return redisClient;
  }

  const client = createClient({
    url,
    socket: {
      connectTimeout: 5000,
      reconnectStrategy: (retries) => {
        if (retries > 10) {
          return false;
        }
        return Math.min(retries * 200, 3000);
      },
    },
  });

  client.on("error", (err) => {
    if (!hasLoggedError) {
      hasLoggedError = true;
      console.warn(`Redis error (failing open to MongoDB): ${err.message}`);
    }
  });

  client.on("ready", () => {
    hasLoggedError = false;
    console.log("Redis connected.");
  });

  try {
    await client.connect();
    redisClient = client;
    return redisClient;
  } catch (err) {
    console.warn(`Could not connect to Redis (failing open to MongoDB): ${err.message}`);
    try {
      client.destroy();
    } catch {
      // Ignore cleanup errors on failed initial connect.
    }
    return null;
  }
};

export const closeRedis = async () => {
  if (!redisClient) return;

  const client = redisClient;
  redisClient = null;

  try {
    if (client.isOpen) {
      await client.quit();
      console.log("Redis connection closed.");
    }
  } catch (err) {
    console.warn(`Error closing Redis connection: ${err.message}`);
    try {
      client.destroy();
    } catch {
      // Ignore forced close errors.
    }
  }
};
