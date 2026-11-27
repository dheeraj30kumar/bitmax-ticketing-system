
import bcrypt from "bcryptjs";
import User from "../../modules/user/user.model.js";

// VERIFY OTP
export const verifyOtp = async (data = {}) => {
    const { email, otp } = data;

    // 1. Validate input
    if (!email || !otp) {
        const error = new Error("Email and OTP are required");
        error.statusCode = 400;
        throw error;
    }

    // 2. Find user
    const user = await User.findOne({
        email: email.trim().toLowerCase()
    }).select("+otpHash");

    if (!user) {
        const error = new Error("User not found");
        error.statusCode = 404;
        throw error;
    }

    // 3. Check verification status
    if (user.isVerified) {
        return {
            message: "Account is already verified"
        };
    }

    // 4. Check OTP existence
    if (!user.otpHash || !user.otpExpiresAt) {
        const error = new Error("OTP not found. Please request a new OTP.");
        error.statusCode = 400;
        throw error;
    }

    // 5. Check OTP purpose
    if (user.otpPurpose !== "registration") {
        const error = new Error("Invalid OTP purpose");
        error.statusCode = 400;
        throw error;
    }

    // 6. Check OTP expiry
    if (user.otpExpiresAt.getTime() < Date.now()) {
        const error = new Error("OTP has expired. Please request a new OTP.");
        error.statusCode = 400;
        throw error;
    }

    // 7. Limit OTP attempts
    if ((user.otpAttempts || 0) >= 5) {
        const error = new Error("Too many OTP attempts. Request a new OTP.");
        error.statusCode = 429;
        throw error;
    }

    // 8. Compare OTP
    const isOtpValid = await bcrypt.compare(
        String(otp),
        user.otpHash
    );

    if (!isOtpValid) {
        user.otpAttempts = (user.otpAttempts || 0) + 1;
        await user.save();

        const error = new Error("Invalid OTP");
        error.statusCode = 400;
        throw error;
    }

    // 9. Verify account
    user.isVerified = true;
    user.emailVerified = true;

    // 10. Clear OTP details
    user.otpHash = undefined;
    user.otpExpiresAt = undefined;
    user.otpAttempts = 0;
    user.otpPurpose = undefined;
    user.otpLastSentAt = undefined;

    await user.save();

    return {
        message: "Account verified successfully",
        isVerified: user.isVerified
    };
};
