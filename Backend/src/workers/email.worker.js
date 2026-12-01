
import dotenv from "dotenv";
dotenv.config();

import { Worker } from "bullmq";
import redisConnection from "../config/redis.js";
import EmailEvent from "../modules/email/emailEvent.model.js";
import sendEmail from "../service/email/email.js";

const emailWorker = new Worker(
    "emailQueue",
    async (job) => {
        console.log(`Processing email job: ${job.id}`);

        const {
            to,
            subject,
            html,
            text,
            emailEventId
        } = job.data;

        if (emailEventId) {
            await EmailEvent.findByIdAndUpdate(emailEventId, {
                status: "processing",
                error: null,
            });
        }

        try {
            const result = await sendEmail({
                to,
                subject,
                html,
                text,
            });

            if (emailEventId) {
                await EmailEvent.findByIdAndUpdate(emailEventId, {
                    status: "sent",
                    processedAt: new Date(),
                    error: null,
                });
            }

            console.log(`Email job ${job.id} sent successfully`);

            return result;

        } catch (error) {
            if (emailEventId && job.attemptsMade >= 2) {
                await EmailEvent.findByIdAndUpdate(emailEventId, {
                    status: "failed",
                    error: error.message,
                    processedAt: new Date(),
                });
            }

            throw error;
        }
    },
    {
        connection: redisConnection,
        concurrency: 5,
    }
);

emailWorker.on("completed", (job) => {
    console.log(`Email job ${job.id} completed successfully`);
});

emailWorker.on("failed", (job, error) => {
    console.error(
        `Email job ${job?.id} failed:`,
        error.message
    );
});

emailWorker.on("error", (error) => {
    console.error("Email worker error:", error.message);
});

console.log("Email worker started and waiting for jobs...");

export default emailWorker;
