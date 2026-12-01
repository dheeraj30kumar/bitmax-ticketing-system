
import bcrypt from "bcryptjs";
import crypto from "crypto";
import User from "../../modules/user/user.model.js";
import { generateAccessToken } from "./authLogin.js";

// Generate secure refresh token
const generateRefreshToken = () => {
    return crypto.randomBytes(64).toString("hex");
};

// Hash refresh token before storing
const hashRefreshToken = (token) => {
    return crypto
        .createHash("sha256")
        .update(token)
        .digest("hex");
};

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

    const user = await User.findOne({ email }).select(
        "+otpHash +sessions"
    );

    if (!user) {
        const error = new Error("Invalid or expired OTP.");
        error.statusCode = 400;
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

    // Remove expired sessions
    user.sessions = (user.sessions || []).filter(
        (session) => session.expiresAt > new Date()
    );

    // Generate access and refresh tokens
    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken();
    const refreshTokenHash = hashRefreshToken(refreshToken);

    const REFRESH_TOKEN_EXPIRY = 7 * 24 * 60 * 60 * 1000;

    // Save new device session
    user.sessions.push({
        refreshTokenHash,
        deviceInfo: data.deviceInfo || null,
        ipAddress: data.ipAddress || null,
        expiresAt: new Date(Date.now() + REFRESH_TOKEN_EXPIRY)
    });

    await user.save();

    return {
        success: true,
        message: "Login successful",
        accessToken,
        refreshToken,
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
