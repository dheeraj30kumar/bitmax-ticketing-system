
import { resendOtp } from "../../service/auth/resendOtp.js";

export const resendOtpController = async (req, res, next) => {
    try {
        const result = await resendOtp(req.body || {});

        return res.status(200).json({
            success: true,
            ...result
        });
    } catch (error) {
        next(error);
    }
};
