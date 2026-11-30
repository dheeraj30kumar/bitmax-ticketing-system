
import emailQueue from "../../queues/email.queue.js";

const queueEmail = async ({
    to,
    subject,
    html,
    text,
    emailEventId = null,
}) => {
    if (!to || !subject || (!html && !text)) {
        throw new Error("Missing required email details");
    }

    const job = await emailQueue.add(
        "send-email",
        {
            to,
            subject,
            html,
            text,
            emailEventId,
        },
        {
            priority: 1,
        }
    );

    console.log("Email added to BullMQ queue:", {
        jobId: job.id,
        recipient: to,
        subject,
        emailEventId,
    });

    return {
        success: true,
        queued: true,
        jobId: job.id,
        message: "Email added to background queue",
    };
};

export default queueEmail;
