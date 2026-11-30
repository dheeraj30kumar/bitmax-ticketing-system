import "dotenv/config";
import nodemailer from "nodemailer";

console.log("Email configuration file loaded");

const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 465,
  secure: true,

  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },

  connectionTimeout: 30000,
  greetingTimeout: 30000,
  socketTimeout: 60000,

  tls: {
    rejectUnauthorized: true,
  },
});

transporter.verify((error) => {
  if (error) {
    console.error("Email connection failed:", {
      message: error.message,
      code: error.code,
    });
  } else {
    console.log("Email server is ready to send messages");
  }
});

export default transporter;