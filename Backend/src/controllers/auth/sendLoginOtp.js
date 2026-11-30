
import { sendLoginOtp } from "../../service/auth/sendLoginOtp.js";

export const sendLoginOtpController = async (req, res, next) => {
    try {
        const result = await sendLoginOtp(req.body);

        return res.status(200).json({
            success: true,
            ...result
        });
    } catch (error) {
        next(error);
    }
};
