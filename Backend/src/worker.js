
import dotenv from "dotenv";

dotenv.config();

console.log("Starting BitMax background worker...");

const { default: emailWorker } = await import(
    "./workers/email.worker.js"
);

const shutdown = async (signal) => {
    console.log(`${signal} received. Closing email worker...`);

    try {
        await emailWorker.close();
        process.exit(0);
    } catch (error) {
        console.error("Worker shutdown failed:", error);
        process.exit(1);
    }
};

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
