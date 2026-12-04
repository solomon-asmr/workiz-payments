import Redis from "ioredis";

const url = process.env.REDIS_URL;
if (!url) {
  // Fail fast: better to crash at startup with a clear message
  // than to fail later in a confusing way.
  throw new Error("REDIS_URL is not set. Add it to server/.env");
}

export const redis = new Redis(url, {
  maxRetriesPerRequest: 3, // don't hang forever if Redis is down
  family: 0, // allow IPv4 and IPv6 (needed on Railway's internal network)
});

redis.on("connect", () => console.log("Connected to Redis"));
redis.on("error", (err) => console.error("Redis error:", err.message));
