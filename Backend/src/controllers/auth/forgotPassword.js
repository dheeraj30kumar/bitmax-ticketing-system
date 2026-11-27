import * as authService from "../../service/auth/forgotPassword.js";

export const forgotPassword = async (req, res, next) => {
    try {
        const result = await authService.forgotPassword(req.body || {});

        return res.status(200).json({
            success: true,
            ...result
        });
    } catch (error) {
        next(error);
    }
};