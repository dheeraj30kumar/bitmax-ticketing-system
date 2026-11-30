
import bcrypt from "bcryptjs";
import { randomInt } from "crypto";
import User from "../../modules/user/user.model.js";
import queueEmail from "../email/queueEmail.js";

const escapeHtml = (value = "") =>
    String(value).replace(/[&<>"']/g, (char) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);

const isValidEmail = (email) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);

export const sendLoginOtp = async (data = {}) => {
    if (typeof data.email !== "string") {
        const error = new Error("Please enter a valid email address.");
        error.statusCode = 400;
        throw error;
    }

    const email = data.email.trim().toLowerCase();
    const selectedRole = String(data.role || "").trim().toLowerCase();

    if (email.length > 254 || !isValidEmail(email)) {
        const error = new Error("Please enter a valid email address.");
        error.statusCode = 400;
        throw error;
    }

    if (selectedRole !== "customer") {
        const error = new Error("OTP login is available only for users.");
        error.statusCode = 403;
        throw error;
    }

    const user = await User.findOne({ email }).select("+otpHash");

    if (!user) {
        const error = new Error(
            "Unable to send OTP. Check your email address."
        );
        error.statusCode = 404;
        throw error;
    }

    if (user.role !== "customer") {
        const error = new Error(
            "OTP login is available only for user accounts."
        );
        error.statusCode = 403;
        throw error;
    }

    if (!user.isActive) {
        const error = new Error("Your account is inactive");
        error.statusCode = 403;
        throw error;
    }

    if (!user.isVerified || !user.emailVerified) {
        const error = new Error(
            "Please verify your email address before using OTP login."
        );
        error.statusCode = 403;
        throw error;
    }

    if (user.otpLastSentAt) {
        const elapsed = Date.now() - user.otpLastSentAt.getTime();

        if (elapsed < 60 * 1000) {
            const error = new Error(
                "Please wait before requesting another OTP."
            );
            error.statusCode = 429;
            throw error;
        }
    }

    const otp = randomInt(100000, 1000000).toString();

    const previousOtp = {
        otpHash: user.otpHash,
        otpExpiresAt: user.otpExpiresAt,
        otpAttempts: user.otpAttempts,
        otpPurpose: user.otpPurpose,
        otpLastSentAt: user.otpLastSentAt
    };

    user.otpHash = await bcrypt.hash(otp, 10);
    user.otpExpiresAt = new Date(Date.now() + 5 * 60 * 1000);
    user.otpAttempts = 0;
    user.otpPurpose = "login";
    user.otpLastSentAt = new Date();

    await user.save();

    try {
        await queueEmail({
            to: email,
            subject: "Your BitMax Login OTP",

            text: `Hello ${user.name},

Your BitMax login OTP is: ${otp}

This OTP expires in 5 minutes.

If you did not request this OTP, please ignore this email.`,

            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 24px; color: #334155;">
                    <h2 style="color: #2563eb;">BitMax Login Verification</h2>
                    <p>Hello ${escapeHtml(user.name)},</p>
                    <p>Use the following OTP to log in to your BitMax account.</p>
                    <div style="margin: 24px 0; padding: 18px; background: #eff6ff; text-align: center; border-radius: 8px;">
                        <h1 style="letter-spacing: 8px; color: #1d4ed8; margin: 0;">${otp}</h1>
                    </div>
                    <p>This OTP expires in <strong>5 minutes</strong>.</p>
                    <p>If you did not request this OTP, please ignore this email.</p>
                    <p>Regards,<br/>BitMax Support Team</p>
                </div>
            `
        });

    } catch (emailError) {
        user.otpHash = previousOtp.otpHash;
        user.otpExpiresAt = previousOtp.otpExpiresAt;
        user.otpAttempts = previousOtp.otpAttempts;
        user.otpPurpose = previousOtp.otpPurpose;
        user.otpLastSentAt = previousOtp.otpLastSentAt;

        await user.save();

        console.error("Login OTP queue failed:", emailError);

        const error = new Error(
            "Unable to queue login OTP. Please try again later."
        );
        error.statusCode = 502;
        throw error;
    }

    return {
        success: true,
        message: "Login OTP has been queued for email delivery."
    };
};
