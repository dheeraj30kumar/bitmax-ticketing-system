
import jwt from "jsonwebtoken";
import User from "../modules/user/user.model.js";

const authMiddleware = async (req, res, next) => {
    // 1. Check server configuration
    if (!process.env.JWT_SECRET) {
        console.error("JWT_SECRET is not configured");

        return res.status(500).json({
            success: false,
            message: "Authentication service is not configured"
        });
    }

    // 2. Get Authorization header
    const authHeader = req.headers.authorization || "";

    if (!authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            success: false,
            message: "Access token is required"
        });
    }

    // 3. Extract token
    const token = authHeader.slice(7).trim();

    if (!token || token.split(".").length !== 3) {
        return res.status(401).json({
            success: false,
            message: "Invalid access token format"
        });
    }

    // 4. Verify JWT
    let decoded;

    try {
        decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
        if (error.name === "TokenExpiredError") {
            return res.status(401).json({
                success: false,
                message: "Access token has expired"
            });
        }

        return res.status(401).json({
            success: false,
            message: "Invalid access token"
        });
    }

    // 5. Validate JWT payload
    if (
        !decoded ||
        typeof decoded !== "object" ||
        typeof decoded.id !== "string" ||
        !/^[a-fA-F0-9]{24}$/.test(decoded.id)
    ) {
        return res.status(401).json({
            success: false,
            message: "Invalid access token payload"
        });
    }

    // 6. Find authenticated user
    try {
        const user = await User.findById(decoded.id).select(
            "_id name email phone role isActive isVerified"
        );

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "User not found"
            });
        }

        // 7. Check account status
        if (user.isActive === false) {
            return res.status(403).json({
                success: false,
                message: "Your account is inactive"
            });
        }

        // 8. Attach user to request
        req.user = user;

        return next();

    } catch (error) {
        return next(error);
    }
};

export default authMiddleware;
