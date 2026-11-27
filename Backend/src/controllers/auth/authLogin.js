import { loginUser } from "../../service/auth/authLogin.js";

export const login = async (req, res, next) => {
    try {
        const result = await loginUser(req.body || {});

        return res.status(200).json({
            success: true,
            ...result
        });
    } catch (error) {
        next(error);
    }
};