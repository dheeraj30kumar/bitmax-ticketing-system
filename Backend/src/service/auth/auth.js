
import bcrypt from "bcryptjs";
import { randomInt } from "crypto";
import User from "../../modules/user/user.model.js";

// REGISTER USER
export const registerUser = async (data = {}) => {
    // 1. Get registration data
    const { password } = data;
    let { name, email, phone } = data;

    // 2. Validate required fields
    if (!name || !email || !phone || !password) {
        const error = new Error(
            "Name, email, phone and password are required"
        );
        error.statusCode = 400;
        throw error;
    }

    // 3. Normalize input values
    name = name.trim();
    email = email.trim().toLowerCase();
    phone = phone.trim();

    // 4. Validate name
    if (name.length < 2 || name.length > 100) {
        const error = new Error(
            "Name must be between 2 and 100 characters"
        );
        error.statusCode = 400;
        throw error;
    }

    // 5. Validate password
    if (typeof password !== "string" || password.length < 8) {
        const error = new Error(
            "Password must contain at least 8 characters"
        );
        error.statusCode = 400;
        throw error;
    }

    // 6. Check existing email or phone
    const existingUser = await User.findOne({
        $or: [
            { email },
            { phone }
        ]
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

    // 7. Hash password
    const passwordHash = await bcrypt.hash(password, 12);

    // 8. Generate six-digit OTP
    const otp = randomInt(100000, 1000000).toString();
    const otpHash = await bcrypt.hash(otp, 10);

    // 9. Set OTP expiry to 5 minutes
    const otpExpiresAt = new Date(
        Date.now() + 5 * 60 * 1000
    );

    // 10. Create user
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

        // Handle duplicate email or phone
        if (error.code === 11000) {
            const duplicateField = Object.keys(
                error.keyPattern || {}
            )[0];

            const message =
                duplicateField === "phone"
                    ? "Phone number is already registered"
                    : "Email is already registered";

            const duplicateError = new Error(message);
            duplicateError.statusCode = 409;

            throw duplicateError;
        }

        throw error;
    }

    // 11. Return safe user information
    const result = {
        user: {
            id: user._id,
            name: user.name,
            email: user.email,
            phone: user.phone,
            role: user.role,
            isVerified: user.isVerified
        },
        message:
            "Registration successful. Please verify your account."
    };

    // 12. Development-only OTP for testing
    if (process.env.NODE_ENV === "development") {
        result.devOtp = otp;
    }

    return result;
};
