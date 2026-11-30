
import bcrypt from "bcryptjs";
import { randomInt } from "crypto";
import User from "../../modules/user/user.model.js";
import sendEmail from "../email/email.js";

// Escape user-provided text before inserting it into HTML.
const escapeHtml = (value = "") =>
    String(value).replace(/[&<>"']/g, (char) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);

// REGISTER USER
export const registerUser = async (data = {}) => {
    const { password } = data;
    let { name, email, phone } = data;

    // Validate required fields
    if (!name || !email || !phone || !password) {
        const error = new Error(
            "Name, email, phone and password are required"
        );
        error.statusCode = 400;
        throw error;
    }

    // Validate input types
    if (
        typeof name !== "string" ||
        typeof email !== "string" ||
        typeof phone !== "string"
    ) {
        const error = new Error("Invalid registration details");
        error.statusCode = 400;
        throw error;
    }

    // Normalize input
    name = name.trim();
    email = email.trim().toLowerCase();
    phone = phone.trim();

    // Validate name
    if (name.length < 2 || name.length > 100) {
        const error = new Error(
            "Name must be between 2 and 100 characters"
        );
        error.statusCode = 400;
        throw error;
    }

    // Validate phone number: exactly 10 digits
    if (!/^[0-9]{10}$/.test(phone)) {
        const error = new Error(
            "Please enter a valid 10-digit phone number."
        );
        error.statusCode = 400;
        throw error;
    }

    // Validate password
    if (typeof password !== "string" || password.length < 8) {
        const error = new Error(
            "Password must contain at least 8 characters"
        );
        error.statusCode = 400;
        throw error;
    }

    // Check existing email or phone
    const existingUser = await User.findOne({
        $or: [{ email }, { phone }]
    });

    if (existingUser) {
        const error = new Error(
            existingUser.email === email
                ? "Email is already registered"
                : "Phone number is already registered"
        );
        error.statusCode = 409;
        throw error;
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 12);

    // Generate OTP
    const otp = randomInt(100000, 1000000).toString();
    const otpHash = await bcrypt.hash(otp, 10);

    // OTP expires in 5 minutes
    const otpExpiresAt = new Date(Date.now() + 5 * 60 * 1000);

    // Create user
    let user;

    try {
        user = await User.create({
            name,
            email,
            phone,
            passwordHash,
            role: "customer",

            isVerified: false,
            emailVerified: false,
            phoneVerified: false,

            otpHash,
            otpExpiresAt,
            otpAttempts: 0,
            otpPurpose: "registration",
            otpLastSentAt: new Date()
        });
    } catch (error) {
        if (error.code === 11000) {
            const duplicateField = Object.keys(
                error.keyPattern || {}
            )[0];

            const duplicateError = new Error(
                duplicateField === "phone"
                    ? "Phone number is already registered"
                    : "Email is already registered"
            );

            duplicateError.statusCode = 409;
            throw duplicateError;
        }

        throw error;
    }

    // Send registration OTP through existing Gmail service
    try {
        console.log("Sending registration OTP to:", email);

        await sendEmail({
            to: email,
            subject: "Verify Your BitMax Account",
            text: `Hello ${name},

Your BitMax verification OTP is: ${otp}

This OTP will expire in 5 minutes.

If you did not create this account, please ignore this email.`,
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 24px; color: #334155;">
                    <h2 style="color: #2563eb;">Welcome to BitMax!</h2>
                    <p>Hello ${escapeHtml(name)},</p>
                    <p>Thank you for registering. Use the OTP below to verify your email address.</p>
                    <div style="margin: 24px 0; padding: 18px; background: #eff6ff; text-align: center; border-radius: 8px;">
                        <h1 style="letter-spacing: 8px; color: #1d4ed8; margin: 0;">${otp}</h1>
                    </div>
                    <p>This OTP expires in <strong>5 minutes</strong>.</p>
                    <p>If you did not create this account, please ignore this email.</p>
                    <p>Regards,<br/>BitMax Support Team</p>
                </div>
            `
        });
    } catch (emailError) {
        console.error("Registration OTP email failed:", emailError);

        const error = new Error(
            "Your account was created, but the OTP email could not be sent. Please use Resend OTP."
        );
        error.statusCode = 502;
        throw error;
    }

    // Safe response
    const result = {
        user: {
            id: user._id,
            name: user.name,
            email: user.email,
            phone: user.phone,
            role: user.role,
            isVerified: user.isVerified
        },
        message: "Registration successful. OTP sent to your email. Please verify your account."
    };

    // Development-only testing
    if (process.env.NODE_ENV === "development") {
        result.devOtp = otp;
    }

    return result;
};
