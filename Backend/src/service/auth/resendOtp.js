
import bcrypt from "bcryptjs";
import { randomInt } from "crypto";
import User from "../../modules/user/user.model.js";

// RESEND OTP
export const resendOtp = async (data = {}) => {
    const { email } = data;

    // 1. Validate email
    if (!email) {
        const error = new Error("Email is required");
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

    // 3. Check if already verified
    if (user.isVerified) {
        const error = new Error("Account is already verified");
        error.statusCode = 400;
        throw error;
    }

    // 4. Check resend cooldown (60 seconds)
    if (user.otpLastSentAt) {
        const timeDifference =
            Date.now() - user.otpLastSentAt.getTime();

        if (timeDifference < 60 * 1000) {
            const remainingSeconds = Math.ceil(
                (60 * 1000 - timeDifference) / 1000
            );

            const error = new Error(
                `Please wait ${remainingSeconds} seconds before requesting another OTP`
            );

            error.statusCode = 429;
            throw error;
        }
    }

    // 5. Generate new OTP
    const otp = randomInt(100000, 1000000).toString();

    // 6. Hash OTP
    const otpHash = await bcrypt.hash(otp, 10);

    // 7. Update OTP details
    user.otpHash = otpHash;
    user.otpExpiresAt = new Date(Date.now() + 5 * 60 * 1000);
    user.otpAttempts = 0;
    user.otpPurpose = "registration";
    user.otpLastSentAt = new Date();

    await user.save();

    // 8. Return response
    const result = {
        message: "New OTP generated successfully"
    };

    // Development testing only
    if (process.env.NODE_ENV === "development") {
        result.devOtp = otp;
    }

    return result;
};
