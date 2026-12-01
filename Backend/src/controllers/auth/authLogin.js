
import { loginUser } from "../../service/auth/authLogin.js";

export const login = async (req, res, next) => {
    try {
        const result = await loginUser({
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
