
import express from "express";
import authMiddleware from "../../middleware/auth.js";

import {
  getNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  getUnreadNotificationCount,
} from "../../controllers/notification/notification.js";

const router = express.Router();

// GET ALL NOTIFICATIONS
router.get("/", authMiddleware, getNotifications);

// GET UNREAD COUNT
router.get("/unread-count", authMiddleware, getUnreadNotificationCount);

// MARK ALL AS READ
router.patch("/read-all", authMiddleware, markAllNotificationsAsRead);

// MARK SINGLE NOTIFICATION AS READ
router.patch("/:id/read", authMiddleware, markNotificationAsRead);

export default router;
