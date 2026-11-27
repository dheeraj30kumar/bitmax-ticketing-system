
import { verifyOtp } from "../../service/auth/verifyOtp.js";

export const verifyOtpController = async (req, res, next) => {
    try {
        const result = await verifyOtp(req.body || {});

        return res.status(200).json({
            success: true,
            ...result
        });
    } catch (error) {
        next(error);
    }
};
