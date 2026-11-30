
import { verifyLoginOtp } from "../../service/auth/verifyLoginOtp.js";

export const verifyLoginOtpController = async (req, res, next) => {
    try {
        const result = await verifyLoginOtp(req.body);

        return res.status(200).json({
            success: true,
            ...result
        });
    } catch (error) {
        next(error);
    }
};
