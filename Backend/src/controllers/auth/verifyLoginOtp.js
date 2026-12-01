
import { verifyLoginOtp } from "../../service/auth/verifyLoginOtp.js";

export const verifyLoginOtpController = async (req, res, next) => {
    try {
        const result = await verifyLoginOtp({
            ...(req.body || {}),
            deviceInfo: req.headers["user-agent"] || null,
            ipAddress: req.ip || null,
        });

        const { refreshToken, ...responseData } = result;

        res.cookie("refreshToken", refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 7 * 24 * 60 * 60 * 1000,
            path: "/api/v1/auth",
        });

        return res.status(200).json({
            success: true,
            ...responseData
        });

    } catch (error) {
        next(error);
    }
};
