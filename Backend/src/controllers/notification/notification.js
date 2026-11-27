
import * as notificationService from "../../service/notification/notification.js";

// GET NOTIFICATIONS
export const getNotifications = async (req, res, next) => {
  try {
    const result = await notificationService.getNotifications(
      req.user._id,
      req.query
    );

    return res.status(200).json({
      success: true,
      message: "Notifications fetched successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// MARK NOTIFICATION AS READ
export const markNotificationAsRead = async (req, res, next) => {
  try {
    const notification =
      await notificationService.markNotificationAsRead(
        req.params.id,
        req.user._id
      );

    return res.status(200).json({
      success: true,
      message: "Notification marked as read",
      data: notification,
    });
  } catch (error) {
    next(error);
  }
};

// MARK ALL NOTIFICATIONS AS READ
export const markAllNotificationsAsRead = async (req, res, next) => {
  try {
    const result =
      await notificationService.markAllNotificationsAsRead(
        req.user._id
      );

    return res.status(200).json({
      success: true,
      message: "All notifications marked as read",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// GET UNREAD NOTIFICATION COUNT
export const getUnreadNotificationCount = async (req, res, next) => {
  try {
    const count =
      await notificationService.getUnreadNotificationCount(
        req.user._id
      );

    return res.status(200).json({
      success: true,
      message: "Unread notification count fetched successfully",
      data: {
        unreadCount: count,
      },
    });
  } catch (error) {
    next(error);
  }
};
