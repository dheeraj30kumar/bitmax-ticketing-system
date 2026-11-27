import {
    readUnreadEmails,
    markEmailAsRead
} from "./inboundEmail.js";

import { processInboundEmail } from "./processInboundEmail.js";

let isPolling = false;

export const pollIncomingEmails = async () => {
    if (isPolling) return;

    isPolling = true;

    try {
        console.log("Checking Gmail for ticket replies...");

        const emails = await readUnreadEmails();

        for (const email of emails) {
            try {
                const result = await processInboundEmail(email);

                console.log("Inbound email result:", result);

                // Mark as read only after successful processing
                // or a deliberate rejection (not a database failure).
                if (
                    result.success ||
                    [
                        "Email already processed",
                        "Ticket number not found",
                        "Ticket not found",
                        "Sender is not authorized for this ticket",
                        "Required email details are missing",
                        "Email content is empty"
                    ].includes(result.message)
                ) {
                    await markEmailAsRead(email.uid);
                }

            } catch (error) {
                console.error(
                    "Email processing failed:",
                    email.messageId,
                    error.message
                );
            }
        }

        console.log("Gmail polling completed.");

    } catch (error) {
        console.error("Gmail polling error:", error.message);

    } finally {
        isPolling = false;
    }
};