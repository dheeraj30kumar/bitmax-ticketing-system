import crypto from "crypto";
import User from "../../modules/user/user.model.js";
import { generateAccessToken } from "./authLogin.js";

// Hash refresh token before database lookup
const hashRefreshToken = (token) => {
    return crypto
        .createHash("sha256")
        .update(token)
        .digest("hex");
};

// REFRESH ACCESS TOKEN
export const refreshAccessToken = async (refreshToken) => {
    if (!refreshToken) {
        const error = new Error("Refresh token is required");
        error.statusCode = 401;
        throw error;
    }

    const tokenHash = hashRefreshToken(refreshToken);
    const now = new Date();

    const user = await User.findOne({
        isActive: true,
        sessions: {
            $elemMatch: {
                refreshTokenHash: tokenHash,
                expiresAt: { $gt: now }
            }
        }
    }).select("+sessions");

    if (!user) {
        const error = new Error("Invalid or expired refresh token");
        error.statusCode = 401;
        throw error;
    }

    const session = user.sessions.find(
        (item) =>
            item.refreshTokenHash === tokenHash &&
            item.expiresAt > now
    );

    if (!session) {
        const error = new Error("Invalid or expired refresh token");
        error.statusCode = 401;
        throw error;
    }

    // Generate new refresh token
    const newRefreshToken = crypto.randomBytes(64).toString("hex");
    const newRefreshTokenHash = hashRefreshToken(newRefreshToken);

    const newExpiry = new Date(
        Date.now() + 7 * 24 * 60 * 60 * 1000
    );

    // Atomically rotate the refresh token
    const updateResult = await User.updateOne(
        {
            _id: user._id,
            sessions: {
                $elemMatch: {
                    _id: session._id,
                    refreshTokenHash: tokenHash,
                    expiresAt: { $gt: now }
                }
            }
        },
        {
            $set: {
                "sessions.$.refreshTokenHash": newRefreshTokenHash,
                "sessions.$.expiresAt": newExpiry
            }
        }
    );

    if (updateResult.modifiedCount === 0) {
        const error = new Error("Refresh token is invalid or already used");
        error.statusCode = 401;
        throw error;
    }

    const accessToken = generateAccessToken(user);

    return {
        accessToken,
        refreshToken: newRefreshToken
    };
};

// LOGOUT
export const logoutUser = async (refreshToken) => {
    if (!refreshToken) {
        return { success: true, message: "Logged out successfully" };
    }

    const tokenHash = hashRefreshToken(refreshToken);

    await User.updateOne(
        { "sessions.refreshTokenHash": tokenHash },
        {
            $pull: {
                sessions: {
                    refreshTokenHash: tokenHash
                }
            }
        }
    );

    return {
        success: true,
        message: "Logged out successfully"
    };
};