import createImapClient from "../../config/imap.js";

export const verifyImapConnection = async () => {
    const imapClient = createImapClient();

    try {
        await imapClient.connect();

        console.log("Gmail IMAP connection successful");

        return true;

    } catch (error) {
        console.error("Gmail IMAP connection failed:", error.message);
        throw error;

    } finally {
        if (imapClient.usable) {
            await imapClient.logout();
        }
    }
};