
import "dotenv/config";
import nodemailer from "nodemailer";

console.log("Email configuration file loaded");

const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
});

transporter.verify((error, success) => {
    if (error) {
        console.log("Email connection failed:", error.message);
    } else {
        console.log("Email server is ready to send messages");
    }
});

export default transporter;
