import transporter from "../../config/email.js";

const sendEmail = async ({ to, subject, html, text }) => {
    try {
        const info = await transporter.sendMail({
            from: process.env.EMAIL_FROM,
            to,
            subject,
            text,
            html,
        });

        console.log("Email sent successfully:", info.messageId);

        return {
            success: true,
            messageId: info.messageId,
        };
    } catch (error) {
    console.error("Email sending failed:", {
        message: error.message,
        code: error.code,
        response: error.response,
        command: error.command,
    });

    throw new Error("Failed to send email");
}
};

export default sendEmail;