
import express from "express";
import {
    register,
} from "../../controllers/auth/auth.js";
import {
    login
} from "../../controllers/auth/authLogin.js";
import { verifyOtpController } from "../../controllers/auth/verifyOtp.js";
import { resendOtpController } from "../../controllers/auth/resendOtp.js";
import {
    forgotPassword
} from "../../controllers/auth/forgotPassword.js";

import {
    verifyResetOtp
} from "../../controllers/auth/verifyResetOtp.js";

import {
    resetPassword
} from "../../controllers/auth/resetPassword.js";

const router = express.Router();

// Registration API
router.post("/register", register);

// Login API
router.post("/login", login);

// verify OTP
router.post("/verify-otp", verifyOtpController);

//resend OTP
router.post("/resend-otp", resendOtpController);

// FORGOT PASSWORD
router.post("/forgot-password", forgotPassword);

// VERIFY PASSWORD RESET OTP
router.post("/verify-reset-otp", verifyResetOtp);

// RESET PASSWORD
router.post("/reset-password", resetPassword);

export default router;
