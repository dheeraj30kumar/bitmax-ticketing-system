
import express from "express";

import { register } from "../../controllers/auth/auth.js";
import { login } from "../../controllers/auth/authLogin.js";
import { verifyOtpController } from "../../controllers/auth/verifyOtp.js";
import { resendOtpController } from "../../controllers/auth/resendOtp.js";

import { sendLoginOtpController } from "../../controllers/auth/sendLoginOtp.js";
import { verifyLoginOtpController } from "../../controllers/auth/verifyLoginOtp.js";

import { forgotPassword } from "../../controllers/auth/forgotPassword.js";
import { verifyResetOtp } from "../../controllers/auth/verifyResetOtp.js";
import { resetPassword } from "../../controllers/auth/resetPassword.js";

const router = express.Router();

// Registration
router.post("/register", register);

// Password login
router.post("/login", login);

// Email OTP login
router.post("/send-login-otp", sendLoginOtpController);
router.post("/verify-login-otp", verifyLoginOtpController);

// Registration OTP
router.post("/verify-otp", verifyOtpController);
router.post("/resend-otp", resendOtpController);

// Forgot password
router.post("/forgot-password", forgotPassword);
router.post("/verify-reset-otp", verifyResetOtp);
router.post("/reset-password", resetPassword);

export default router;
