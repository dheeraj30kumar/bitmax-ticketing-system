import dotenv from "dotenv";
dotenv.config();

import { readUnreadEmails } from "./src/service/email/inboundEmail.js";

try {
    const emails = await readUnreadEmails();

    console.log("Fetched inbound emails:");

    console.log(JSON.stringify(emails, null, 2));

    process.exit(0);
} catch (error) {
    console.error("Reader test failed:", error.message);
    process.exit(1);
}