import {
    refreshAccessToken,
    logoutUser
} from "../../service/auth/refreshToken.js";

const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/api/v1/auth"
};

// REFRESH TOKEN CONTROLLER
export const refreshTokenController = async (req, res, next) => {
    try {
        const token = req.cookies?.refreshToken;

        const result = await refreshAccessToken(token);

        res.cookie("refreshToken", result.refreshToken, {
            ...cookieOptions,
            maxAge: 7 * 24 * 60 * 60 * 1000
        });

        return res.status(200).json({
            success: true,
            message: "Access token refreshed successfully",
            accessToken: result.accessToken
        });

    } catch (error) {
        if (error.statusCode === 401) {
            res.clearCookie("refreshToken", cookieOptions);
        }

        next(error);
    }
};

// LOGOUT CONTROLLER
export const logoutController = async (req, res, next) => {
    try {
        const token = req.cookies?.refreshToken;

        await logoutUser(token);

        res.clearCookie("refreshToken", cookieOptions);

        return res.status(200).json({
            success: true,
            message: "Logged out successfully"
        });

    } catch (error) {
        next(error);
    }
};