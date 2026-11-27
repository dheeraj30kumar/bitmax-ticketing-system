
import { ImapFlow } from "imapflow";

const createImapClient = () => {
    return new ImapFlow({
        host: "imap.gmail.com",
        port: 993,
        secure: true,
        auth: {
            user: process.env.IMAP_USER,
            pass: process.env.IMAP_PASS
        },
        logger: false
    });
};

export default createImapClient;