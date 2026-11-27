import bcrypt from "bcryptjs";
import crypto from "crypto";
import User from "../../modules/user/user.model.js";

export const verifyResetOtp = async (data = {}) => {
    const { otp } = data;

    const identifier = String(
        data.identifier || data.email || data.phone || ""
    ).trim();

    if (!identifier || !otp) {
        const error = new Error("Email/phone and OTP are required");
        error.statusCode = 400;
        throw error;
    }

    const user = await User.findOne({
        $or: [
            { email: identifier.toLowerCase() },
            { phone: identifier }
        ]
    }).select("+otpHash");

    if (!user || user.otpPurpose !== "password-reset" || !user.otpHash) {
        const error = new Error("Invalid OTP or request");
        error.statusCode = 400;
        throw error;
    }

    if (!user.otpExpiresAt || user.otpExpiresAt < new Date()) {
        user.otpHash = undefined;
        user.otpExpiresAt = undefined;
        user.otpPurpose = undefined;
        user.otpAttempts = 0;
        await user.save();

        const error = new Error("OTP has expired");
        error.statusCode = 400;
        throw error;
    }

    if (user.otpAttempts >= 5) {
        const error = new Error("Too many OTP attempts");
        error.statusCode = 429;
        throw error;
    }

    const isValid = await bcrypt.compare(String(otp), user.otpHash);

    if (!isValid) {
        user.otpAttempts += 1;
        await user.save();

        const error = new Error("Invalid OTP");
        error.statusCode = 400;
        throw error;
    }

    // Generate a secure, temporary password-reset token
    const resetToken = crypto.randomBytes(32).toString("hex");

    // Store only the hash in the database
    user.passwordResetTokenHash = crypto
        .createHash("sha256")
        .update(resetToken)
        .digest("hex");

    user.passwordResetExpiresAt = new Date(Date.now() + 10 * 60 * 1000);

    // Clear the OTP after successful verification
    user.otpHash = undefined;
    user.otpExpiresAt = undefined;
    user.otpPurpose = undefined;
    user.otpAttempts = 0;

    await user.save();

    return {
        message: "OTP verified successfully",
        verified: true,
        resetToken
    };
};