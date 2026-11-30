
import bcrypt from "bcryptjs";
import User from "../../modules/user/user.model.js";
import { generateAccessToken } from "./authLogin.js";

export const verifyLoginOtp = async (data = {}) => {
    const email = String(data.email || "").trim().toLowerCase();
    const otp = String(data.otp || "").trim();
    const selectedRole = String(data.role || "").trim().toLowerCase();

    if (
        !email ||
        email.length > 254 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) ||
        !/^\d{6}$/.test(otp)
    ) {
        const error = new Error(
            "Please provide a valid email and 6-digit OTP."
        );
        error.statusCode = 400;
        throw error;
    }

    // OTP login is exclusively for customers
    if (selectedRole !== "customer") {
        const error = new Error("OTP login is available only for users.");
        error.statusCode = 403;
        throw error;
    }

    const user = await User.findOne({ email }).select("+otpHash");

    if (!user) {
        const error = new Error("Invalid or expired OTP.");
        error.statusCode = 400;
        throw error;
    }

    // Prevent agents and admins from using customer OTP login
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

        const attemptsRemaining = 5 - user.otpAttempts;

        if (user.otpAttempts >= 5) {
            user.otpHash = undefined;
            user.otpExpiresAt = undefined;
            user.otpPurpose = undefined;
            user.otpAttempts = 0;
        }

        await user.save();

        const error = new Error(
            attemptsRemaining > 0
                ? `Incorrect OTP. ${attemptsRemaining} attempts remaining.`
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
        success: true,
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
