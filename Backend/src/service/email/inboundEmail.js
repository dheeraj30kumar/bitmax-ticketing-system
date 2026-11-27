import createImapClient from "../../config/imap.js";
import { simpleParser } from "mailparser";

// Extract the new reply and remove quoted email history
const extractNewReply = (text) => {
    if (!text) return "";

    const replyMarkers = [
        /^On .+wrote:$/im,
        /^From:\s.+$/im,
        /^-{2,}\s*Original Message\s*-{2,}$/im,
        /^_{5,}$/m
    ];

    let cleanText = text;

    for (const marker of replyMarkers) {
        const match = cleanText.match(marker);

        if (match && match.index !== undefined) {
            cleanText = cleanText.substring(0, match.index);
        }
    }

    return cleanText.trim();
};

export const readUnreadEmails = async () => {
    const imapClient = createImapClient();
    let lock;

    try {
        await imapClient.connect();

        lock = await imapClient.getMailboxLock("INBOX");

        // Search only unread emails containing the ticket prefix
        const unreadEmails = await imapClient.search(
            {
                seen: false,
                subject: "TKT-"
            },
            { uid: true }
        );

        console.log("Unread ticket emails found:", unreadEmails.length);

        const emailList = [];

        for (const uid of unreadEmails) {
            const message = await imapClient.fetchOne(
                uid,
                {
                    uid: true,
                    source: true
                },
                {
                    uid: true
                }
            );

            if (!message?.source) continue;

            const parsedEmail = await simpleParser(message.source);
            const attachments = (parsedEmail.attachments || []).map((attachment) => ({
    filename: attachment.filename || "attachment",
    contentType: attachment.contentType,
    size: attachment.size,
    content: attachment.content
}));
            const newReply = extractNewReply(parsedEmail.text || "");

            emailList.push({
    uid,
    messageId: parsedEmail.messageId || null,
    from: parsedEmail.from?.value?.[0]?.address || null,
    subject: parsedEmail.subject || "",
    text: newReply,
    html: typeof parsedEmail.html === "string"
        ? parsedEmail.html
        : "",
    attachments
});
        }

        return emailList;

    } catch (error) {
        console.error("Error reading inbound emails:", error.message);
        throw error;

    } finally {
        if (lock) lock.release();

        if (imapClient.usable) {
            await imapClient.logout();
        }
    }
};

// Mark an email as read after processing
export const markEmailAsRead = async (uid) => {
    const imapClient = createImapClient();
    let lock;

    try {
        await imapClient.connect();

        lock = await imapClient.getMailboxLock("INBOX");

        await imapClient.messageFlagsAdd(
            uid,
            ["\\Seen"],
            { uid: true }
        );

        console.log("Email marked as read:", uid);

    } catch (error) {
        console.error("Unable to mark email as read:", error.message);
        throw error;

    } finally {
        if (lock) lock.release();

        if (imapClient.usable) {
            await imapClient.logout();
        }
    }
};