
import dotenv from "dotenv";
import Redis from "ioredis";

dotenv.config();

if (!process.env.REDIS_URL) {
    throw new Error("REDIS_URL is missing from environment variables");
}

const redisConnection = new Redis(process.env.REDIS_URL, {
    maxRetriesPerRequest: null,
    enableReadyCheck: false,
    retryStrategy(times) {
        return Math.min(times * 500, 5000);
    },
});

redisConnection.on("connect", () => {
    console.log("Redis connected successfully");
});

redisConnection.on("error", (error) => {
    console.error("Redis connection error:", error.message);
});

export default redisConnection;
