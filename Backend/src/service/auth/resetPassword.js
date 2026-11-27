import bcrypt from "bcryptjs";
import crypto from "crypto";
import User from "../../modules/user/user.model.js";

export const resetPassword = async (data = {}) => {
    const { resetToken, newPassword, confirmPassword } = data;

    // 1. Validate input
    if (!resetToken || !newPassword || !confirmPassword) {
        const error = new Error(
            "Reset token, new password and confirm password are required"
        );
        error.statusCode = 400;
        throw error;
    }

    // 2. Check password match
    if (newPassword !== confirmPassword) {
        const error = new Error("Passwords do not match");
        error.statusCode = 400;
        throw error;
    }

    // 3. Validate password strength
    if (newPassword.length < 8) {
        const error = new Error(
            "Password must be at least 8 characters long"
        );
        error.statusCode = 400;
        throw error;
    }

    // 4. Hash the reset token
    const resetTokenHash = crypto
        .createHash("sha256")
        .update(resetToken)
        .digest("hex");

    // 5. Find user with valid reset token
    const user = await User.findOne({
        passwordResetTokenHash: resetTokenHash,
        passwordResetExpiresAt: { $gt: new Date() },
        isActive: true
    }).select("+passwordResetTokenHash");

    if (!user) {
        const error = new Error(
            "Invalid or expired password reset token"
        );
        error.statusCode = 400;
        throw error;
    }

    // 6. Hash the new password
    user.passwordHash = await bcrypt.hash(newPassword, 12);

    // 7. Invalidate reset token
    user.passwordResetTokenHash = undefined;
    user.passwordResetExpiresAt = undefined;

    // 8. Clear old sessions for security
    user.sessions = [];

    // 9. Save changes
    await user.save();

    return {
        message: "Password reset successfully. Please log in again."
    };
};