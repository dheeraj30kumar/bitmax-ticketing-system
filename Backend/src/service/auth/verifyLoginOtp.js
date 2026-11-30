
import bcrypt from "bcryptjs";
import User from "../../modules/user/user.model.js";
import { generateAccessToken } from "./authLogin.js";

export const verifyLoginOtp = async (data = {}) => {
    const email = String(data.email || "").trim().toLowerCase();
    const otp = String(data.otp || "").trim();

    if (!email || !/^\d{6}$/.test(otp)) {
        const error = new Error(
            "Please provide a valid email and 6-digit OTP."
        );
        error.statusCode = 400;
        throw error;
    }

    const user = await User.findOne({ email }).select("+otpHash");

    if (!user) {
        const error = new Error("Invalid or expired OTP.");
        error.statusCode = 400;
        throw error;
    }

    if (!user.isActive) {
        const error = new Error("Your account is inactive");
        error.statusCode = 403;
        throw error;
    }

    if (!user.isVerified || !user.emailVerified) {
        const error = new Error(
            "Please verify your email address before logging in."
        );
        error.statusCode = 403;
        throw error;
    }

    if (
        user.otpPurpose !== "login" ||
        !user.otpHash ||
        !user.otpExpiresAt ||
        user.otpExpiresAt.getTime() <= Date.now()
    ) {
        const error = new Error("Invalid or expired OTP.");
        error.statusCode = 400;
        throw error;
    }

    // Maximum 5 incorrect OTP attempts
    if (user.otpAttempts >= 5) {
        user.otpHash = undefined;
        user.otpExpiresAt = undefined;
        user.otpPurpose = undefined;
        user.otpAttempts = 0;
        await user.save();

        const error = new Error(
            "Too many incorrect OTP attempts. Please request a new OTP."
        );
        error.statusCode = 429;
        throw error;
    }

    const isOtpValid = await bcrypt.compare(otp, user.otpHash);

    if (!isOtpValid) {
        user.otpAttempts += 1;

        if (user.otpAttempts >= 5) {
            user.otpHash = undefined;
            user.otpExpiresAt = undefined;
            user.otpPurpose = undefined;
            user.otpAttempts = 0;
        }

        await user.save();

        const error = new Error(
            user.otpPurpose
                ? `Incorrect OTP. ${5 - user.otpAttempts} attempts remaining.`
                : "Too many incorrect attempts. Please request a new OTP."
        );

        error.statusCode = 401;
        throw error;
    }

    // Clear OTP after successful verification
    user.otpHash = undefined;
    user.otpExpiresAt = undefined;
    user.otpPurpose = undefined;
    user.otpAttempts = 0;
    user.otpLastSentAt = undefined;
    user.lastLoginAt = new Date();

    await user.save();

    const accessToken = generateAccessToken(user);

    return {
        message: "Login successful",
        accessToken,
        user: {
            id: user._id,
            name: user.name,
            email: user.email,
            phone: user.phone,
            role: user.role,
            isVerified: user.isVerified,
            lastLoginAt: user.lastLoginAt
        }
    };
};
