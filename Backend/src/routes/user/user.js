
import express from "express";

import * as userController from "../../controllers/user/user.js";
import authMiddleware from "../../middleware/auth.js";
import authorizeRole from "../../middleware/authorizeRole.js";

const router = express.Router();

// Protected user routes
router.get("/me", authMiddleware, userController.getMyProfile);
router.put("/me", authMiddleware, userController.updateMyProfile);

// Admin routes
// Admin-only routes
router.get("/", authMiddleware, authorizeRole("admin"), userController.getAllUsers);

router.get("/:id", authMiddleware, authorizeRole("admin"), userController.getUserById);

router.patch("/:id/role", authMiddleware, authorizeRole("admin"), userController.updateUserRole);

router.patch("/:id/status", authMiddleware, authorizeRole("admin"), userController.updateUserStatus);
export default router;
