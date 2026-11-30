
import bcrypt from "bcryptjs";
import { randomInt } from "crypto";
import User from "../../modules/user/user.model.js";
import queueEmail from "../email/queueEmail.js";

const escapeHtml = (value = "") => {
    return String(value).replace(/[&<>"']/g, (char) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
    })[char]);
};

// FORGOT PASSWORD - QUEUE OTP EMAIL
export const forgotPassword = async (data = {}) => {
    const identifier = String(
        data.identifier || data.email || ""
    ).trim().toLowerCase();

    if (!identifier) {
        const error = new Error("Email is required");
        error.statusCode = 400;
        throw error;
    }

    const response = {
        message: "If an account exists, an OTP will be sent."
    };

    const user = await User.findOne({
        email: identifier
    });

    if (!user || !user.isActive) {
        return response;
    }

    if (
        user.otpLastSentAt &&
        Date.now() - user.otpLastSentAt.getTime() < 60000
    ) {
        const error = new Error(
            "Please wait 60 seconds before requesting another OTP."
        );
        error.statusCode = 429;
        throw error;
    }

    const otp = randomInt(100000, 1000000).toString();
    const otpHash = await bcrypt.hash(otp, 10);

    user.otpHash = otpHash;
    user.otpExpiresAt = new Date(Date.now() + 5 * 60 * 1000);
    user.otpAttempts = 0;
    user.otpPurpose = "password-reset";
    user.otpLastSentAt = new Date();

    await user.save();

    try {
        await queueEmail({
            to: user.email,
            subject: "BitMax - Password Reset OTP",

            text: `
Hello ${user.name},

We received a request to reset your BitMax account password.

Your OTP is: ${otp}

This OTP is valid for 5 minutes.

If you did not request this password reset, please ignore this email.

Regards,
BitMax Support Team
            `,

            html: `
                <div style="
                    max-width: 550px;
                    margin: 20px auto;
                    padding: 30px;
                    font-family: Arial, sans-serif;
                    color: #334155;
                    border: 1px solid #e2e8f0;
                    border-radius: 12px;
                ">
                    <h2 style="color: #2563eb;">BitMax Support</h2>
                    <h3>Password Reset Request</h3>
                    <p>Hello ${escapeHtml(user.name)},</p>
                    <p>We received a request to reset your BitMax account password.</p>

                    <div style="
                        margin: 25px 0;
                        padding: 20px;
                        text-align: center;
                        background: #eff6ff;
                        border-radius: 8px;
                    ">
                        <p>Your verification OTP</p>
                        <h1 style="
                            margin: 0;
                            color: #2563eb;
                            letter-spacing: 8px;
                        ">${otp}</h1>
                    </div>

                    <p>This OTP expires in <strong>5 minutes</strong>.</p>
                    <p>Do not share this OTP with anyone.</p>
                    <p>If you did not request a password reset, please ignore this email.</p>
                    <hr style="border: 0; border-top: 1px solid #e2e8f0;">
                    <p style="font-size: 12px; color: #64748b;">
                        BitMax Ticketing System
                    </p>
                </div>
            `
        });

        console.log("Password reset OTP queued:", user.email);

    } catch (error) {
        user.otpHash = undefined;
        user.otpExpiresAt = undefined;
        user.otpPurpose = undefined;
        user.otpLastSentAt = undefined;
        user.otpAttempts = 0;

        await user.save();

        throw error;
    }

    return response;
};
