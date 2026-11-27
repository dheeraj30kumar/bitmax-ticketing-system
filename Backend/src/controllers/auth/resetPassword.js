import * as authService from "../../service/auth/resetPassword.js";

export const resetPassword = async (req, res, next) => {
    try {
        const result = await authService.resetPassword(req.body || {});

        return res.status(200).json({
            success: true,
            ...result
        });
    } catch (error) {
        next(error);
    }
};