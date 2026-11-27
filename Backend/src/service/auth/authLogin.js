
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../../modules/user/user.model.js";

// LOGIN USER
export const loginUser = async (data = {}) => {
    const { password } = data;

    // 1. Get login identifier
    const identifier = String(
        data.identifier || data.email || data.phone || ""
    ).trim();

    if (!identifier || !password) {
        const error = new Error(
            "Email/phone and password are required"
        );
        error.statusCode = 400;
        throw error;
    }

    // 2. Find user by email or phone
    const isEmail = identifier.includes("@");

    const user = await User.findOne(
        isEmail
            ? { email: identifier.toLowerCase() }
            : { phone: identifier }
    ).select("+passwordHash");

    // Use a generic error to avoid revealing registered accounts
    if (!user) {
        const error = new Error("Invalid email/phone or password");
        error.statusCode = 401;
        throw error;
    }

    // 3. Check account lock
    const now = Date.now();

    if (user.lockUntil && user.lockUntil.getTime() > now) {
        const error = new Error(
            "Account temporarily locked. Please try again later."
        );
        error.statusCode = 423;
        throw error;
    }

    // Reset expired lock
    if (user.lockUntil && user.lockUntil.getTime() <= now) {
        user.loginAttempts = 0;
        user.lockUntil = undefined;
    }

    // 4. Check account status
    if (!user.isActive) {
        const error = new Error("Your account is inactive");
        error.statusCode = 403;
        throw error;
    }

    // 5. Check account verification
    if (!user.isVerified) {
        const error = new Error(
            "Please verify your account before logging in"
        );
        error.statusCode = 403;
        throw error;
    }

    // 6. Check password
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
                : "Invalid email/phone or password"
        );

        error.statusCode = user.lockUntil ? 423 : 401;
        throw error;
    }

    // 7. Check JWT secret
    if (!process.env.JWT_SECRET) {
        throw new Error("JWT_SECRET is not configured");
    }

    // 8. Reset login attempts after successful login
    user.loginAttempts = 0;
    user.lockUntil = undefined;
    user.lastLoginAt = new Date();

    await user.save();

    // 9. Generate access token
    const accessToken = jwt.sign(
        {
            id: user._id.toString(),
            role: user.role
        },
        process.env.JWT_SECRET,
        {
            expiresIn: process.env.JWT_ACCESS_EXPIRES_IN || "1d"
        }
    );

    // 10. Return safe user information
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
