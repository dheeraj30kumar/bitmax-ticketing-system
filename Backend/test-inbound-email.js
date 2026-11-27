import dotenv from "dotenv";

dotenv.config();

const { readUnreadEmails } = await import(
    "./src/service/email/inboundEmail.js"
);

try {
    const emails = await readUnreadEmails();

    console.log("Total emails read:", emails.length);
    console.log("Email details:", emails);

} catch (error) {
    console.error("Inbound email test failed:", error.message);
}