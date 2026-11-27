import * as authService from "../../service/auth/verifyResetOtp.js";

export const verifyResetOtp = async (req, res, next) => {
    try {
        const result = await authService.verifyResetOtp(req.body || {});

        return res.status(200).json({
            success: true,
            ...result
        });
    } catch (error) {
        next(error);
    }
};