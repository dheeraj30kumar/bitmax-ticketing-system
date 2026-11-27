import * as authService from "../../service/auth/auth.js";

export const register = async (req, res, next) => {
    try {
        console.log("Registration data:", req.body);

        if (!req.body || Object.keys(req.body).length === 0) {
            return res.status(400).json({
                success: false,
                message: "Please provide registration details"
            });
        }

        const result = await authService.registerUser(req.body);

        return res.status(201).json({
            success: true,
            ...result
        });

    } catch (error) {
        next(error);
    }
};