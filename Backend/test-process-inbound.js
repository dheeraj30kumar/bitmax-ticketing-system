import dotenv from "dotenv";
dotenv.config();

import connectDB from "./src/config/database.js";
import { processInboundEmail } from "./src/service/email/processInboundEmail.js";

const pngBuffer = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/S5sAAAAASUVORK5CYII=",
    "base64"
);

const testEmail = {
    messageId: `<attachment-test-${Date.now()}@bitmax.local>`,
    from: "customer@example.com",
    subject: "Re: Ticket TKT-1795599733508-4726",
    text: `Hello support,

I still need help with my account.

On Tue, Nov 25, 2026, support@example.com wrote:
Please provide more details about your issue.

----- Original Message -----
Previous conversation content.`,
    html: "",
    attachments: [
        {
            filename: "customer-image.png",
            contentType: "image/png",
            size: pngBuffer.length,
            content: pngBuffer
        }
    ]
};

try {
    await connectDB();

    const result = await processInboundEmail(testEmail);

    console.log("Simulated inbound email result:", result);

    process.exit(0);
} catch (error) {
    console.error("Simulation failed:", error.message);
    process.exit(1);
}