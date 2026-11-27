import { processInboundEmail } from "../../service/email/processInboundEmail.js";

export const testInboundEmail = async (req, res, next) => {
    try {
        const result = await processInboundEmail(req.body);

        return res.status(result.success ? 200 : 400).json(result);
    } catch (error) {
        next(error);
    }
};