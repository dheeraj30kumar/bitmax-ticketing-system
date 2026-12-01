
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import User from "../../modules/user/user.model.js";

// Generate JWT access token
export const generateAccessToken = (user) => {
    if (!process.env.JWT_SECRET) {
        throw new Error("JWT_SECRET is not configured");
    }

    return jwt.sign(
        {
            id: user._id.toString(),
            role: user.role
        },
        process.env.JWT_SECRET,
        {
            expiresIn: process.env.JWT_ACCESS_EXPIRES_IN || "15m"
        }
    );
};

// Generate secure refresh token
const generateRefreshToken = () => {
    return crypto.randomBytes(64).toString("hex");
};

// Hash refresh token before storing it
const hashRefreshToken = (token) => {
    return crypto
        .createHash("sha256")
        .update(token)
        .digest("hex");
};

// Return safe user information
const getSafeUser = (user) => ({
    id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    isVerified: user.isVerified,
    lastLoginAt: user.lastLoginAt
});

// LOGIN USER WITH EMAIL AND PASSWORD
export const loginUser = async (data = {}) => {
    const email = String(data.email || data.identifier || "")
        .trim()
        .toLowerCase();

    const password = data.password;
    const selectedRole = String(data.role || "").trim().toLowerCase();

    const allowedRoles = ["customer", "agent", "admin"];

    if (!email || !password || !selectedRole) {
        const error = new Error(
            "Email, password and login role are required"
        );
        error.statusCode = 400;
        throw error;
    }

    if (
        email.length > 254 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)
    ) {
        const error = new Error("Please enter a valid email address");
        error.statusCode = 400;
        throw error;
    }

    if (!allowedRoles.includes(selectedRole)) {
        const error = new Error("Invalid login role");
        error.statusCode = 400;
        throw error;
    }

    const user = await User.findOne({ email }).select(
        "+passwordHash +sessions"
    );

    if (!user) {
        const error = new Error("Invalid email or password");
        error.statusCode = 401;
        throw error;
    }

    if (user.role !== selectedRole) {
        const error = new Error(
            `This account is not registered as ${selectedRole}. Please select the correct login option.`
        );
        error.statusCode = 403;
        throw error;
    }

    const now = Date.now();

    if (user.lockUntil && user.lockUntil.getTime() > now) {
        const error = new Error(
            "Account temporarily locked. Please try again later."
        );
        error.statusCode = 423;
        throw error;
    }

    if (user.lockUntil && user.lockUntil.getTime() <= now) {
        user.loginAttempts = 0;
        user.lockUntil = undefined;
    }

    if (!user.isActive) {
        const error = new Error("Your account is inactive");
        error.statusCode = 403;
        throw error;
    }

    if (!user.isVerified) {
        const error = new Error(
            "Please verify your account before logging in"
        );
        error.statusCode = 403;
        throw error;
    }

    const isPasswordValid = await bcrypt.compare(
        password,
        user.passwordHash
    );

    if (!isPasswordValid) {
        user.loginAttempts = (user.loginAttempts || 0) + 1;

        const MAX_LOGIN_ATTEMPTS = 5;
        const LOCK_TIME = 15 * 60 * 1000;

        if (user.loginAttempts >= MAX_LOGIN_ATTEMPTS) {
            user.lockUntil = new Date(Date.now() + LOCK_TIME);
        }

        await user.save();

        const error = new Error(
            user.lockUntil
                ? "Too many failed attempts. Account locked for 15 minutes."
                : "Invalid email or password"
        );

        error.statusCode = user.lockUntil ? 423 : 401;
        throw error;
    }

    // Successful login
    user.loginAttempts = 0;
    user.lockUntil = undefined;
    user.lastLoginAt = new Date();

    // Remove expired sessions
    user.sessions = (user.sessions || []).filter(
        (session) => session.expiresAt > new Date()
    );

    // Generate tokens
    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken();

    const refreshTokenHash = hashRefreshToken(refreshToken);

    const REFRESH_TOKEN_EXPIRY = 7 * 24 * 60 * 60 * 1000;

    // Save refresh token session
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
        user: getSafeUser(user)
    };
};
