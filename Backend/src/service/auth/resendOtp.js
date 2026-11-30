
import bcrypt from "bcryptjs";
import { randomInt } from "crypto";
import User from "../../modules/user/user.model.js";
import sendEmail from "../email/email.js";

// RESEND REGISTRATION OTP
export const resendOtp = async (data = {}) => {
    console.log("UPDATED RESEND OTP SERVICE EXECUTED");

    // 1. Validate email
    const email = data.email;

    if (!email || typeof email !== "string") {
        const error = new Error("Please provide your registered email address.");
        error.statusCode = 400;
        throw error;
    }

    const normalizedEmail = email.trim().toLowerCase();

    // 2. Find user
    const user = await User.findOne({
        email: normalizedEmail
    }).select("+otpHash");

    if (!user) {
        const error = new Error("User not found. Please register first.");
        error.statusCode = 404;
        throw error;
    }

    // 3. Check verification
    if (user.isVerified) {
        const error = new Error("Your account is already verified. Please log in.");
        error.statusCode = 400;
        throw error;
    }

    // 4. Check resend cooldown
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

    // 5. Generate OTP
    const otp = randomInt(100000, 1000000).toString();

    // 6. Send OTP email first
    console.log("Sending registration OTP to:", normalizedEmail);

    try {
        await sendEmail({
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

                    <p>Hello ${String(user.name).replace(/[&<>"']/g, char => ({
                        "&": "&amp;",
                        "<": "&lt;",
                        ">": "&gt;",
                        '"': "&quot;",
                        "'": "&#39;"
                    })[char])},</p>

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

        console.log("Registration OTP email sent successfully.");
    } catch (emailError) {
        console.error("Registration OTP email failed:", emailError);

        const error = new Error(
            "Unable to send OTP email. Please try again later."
        );

        error.statusCode = 502;
        throw error;
    }

    // 7. Hash OTP and save after successful email delivery
    user.otpHash = await bcrypt.hash(otp, 10);
    user.otpExpiresAt = new Date(Date.now() + 5 * 60 * 1000);
    user.otpAttempts = 0;
    user.otpPurpose = "registration";
    user.otpLastSentAt = new Date();

    await user.save();

    // 8. Return response
    return {
        message: "A new verification OTP has been sent to your registered email."
    };
};
