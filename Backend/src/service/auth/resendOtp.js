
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

// RESEND REGISTRATION OTP
export const resendOtp = async (data = {}) => {
    console.log("UPDATED RESEND OTP SERVICE EXECUTED");

    const email = data.email;

    if (!email || typeof email !== "string") {
        const error = new Error(
            "Please provide your registered email address."
        );
        error.statusCode = 400;
        throw error;
    }

    const normalizedEmail = email.trim().toLowerCase();

    const user = await User.findOne({
        email: normalizedEmail
    }).select("+otpHash");

    if (!user) {
        const error = new Error(
            "User not found. Please register first."
        );
        error.statusCode = 404;
        throw error;
    }

    if (user.isVerified) {
        const error = new Error(
            "Your account is already verified. Please log in."
        );
        error.statusCode = 400;
        throw error;
    }

    if (user.otpLastSentAt) {
        const elapsed = Date.now() - user.otpLastSentAt.getTime();

        if (elapsed < 60000) {
            const remaining = Math.ceil((60000 - elapsed) / 1000);

            const error = new Error(
                `Please wait ${remaining} seconds before requesting another OTP.`
            );

            error.statusCode = 429;
            throw error;
        }
    }

    const otp = randomInt(100000, 1000000).toString();

    // Save OTP before queueing email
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
    user.otpPurpose = "registration";
    user.otpLastSentAt = new Date();

    await user.save();

    try {
        console.log("Queueing registration OTP for:", normalizedEmail);

        await queueEmail({
            to: normalizedEmail,
            subject: "BitMax - Email Verification OTP",

            text: `Hello ${user.name},

Your BitMax account verification OTP is: ${otp}

This OTP is valid for 5 minutes.

If you did not request this OTP, please ignore this email.

Regards,
BitMax Support Team`,

            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 25px; color: #334155;">
                    <h2 style="color: #2563eb;">BitMax Account Verification</h2>

                    <p>Hello ${escapeHtml(user.name)},</p>

                    <p>Use the following OTP to verify your BitMax account:</p>

                    <div style="background: #eff6ff; padding: 20px; text-align: center; border-radius: 8px;">
                        <h1 style="color: #2563eb; letter-spacing: 8px; margin: 0;">
                            ${otp}
                        </h1>
                    </div>

                    <p>This OTP expires in <strong>5 minutes</strong>.</p>

                    <p>If you did not request this OTP, please ignore this email.</p>

                    <p>Regards,<br/>BitMax Support Team</p>
                </div>
            `
        });

        console.log("Registration OTP queued successfully.");

    } catch (emailError) {
        console.error("Registration OTP queue failed:", emailError);

        // Restore previous OTP if queue insertion fails
        user.otpHash = previousOtp.otpHash;
        user.otpExpiresAt = previousOtp.otpExpiresAt;
        user.otpAttempts = previousOtp.otpAttempts;
        user.otpPurpose = previousOtp.otpPurpose;
        user.otpLastSentAt = previousOtp.otpLastSentAt;

        await user.save();

        const error = new Error(
            "Unable to queue OTP email. Please try again later."
        );

        error.statusCode = 502;
        throw error;
    }

    return {
        message: "Your verification OTP has been queued for email delivery."
    };
};
