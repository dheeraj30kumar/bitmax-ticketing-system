
import mongoose from "mongoose";
import Notification from "../../modules/notification/notification.model.js";

// CREATE NOTIFICATION
export const createNotification = async (data) => {
  const {
    recipientId,
    ticketId,
    activityId,
    type,
    title,
    message,
  } = data;

  if (!recipientId || !mongoose.Types.ObjectId.isValid(recipientId)) {
    const error = new Error("Valid recipient ID is required");
    error.statusCode = 400;
    throw error;
  }

  if (!type || !title || !message) {
    const error = new Error("Type, title and message are required");
    error.statusCode = 400;
    throw error;
  }

  return await Notification.create({
    recipientId,
    ticketId: ticketId || null,
    activityId: activityId || null,
    type,
    title,
    message,
  });
};

// GET USER NOTIFICATIONS
export const getNotifications = async (userId, query = {}) => {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(query.limit) || 10));
  const skip = (page - 1) * limit;

  const filter = {
    recipientId: userId,
  };

  if (query.isRead === "true") {
    filter.isRead = true;
  } else if (query.isRead === "false") {
    filter.isRead = false;
  }

  const [notifications, total, unreadCount] = await Promise.all([
    Notification.find(filter)
      .populate("ticketId", "ticketNumber subject")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),

    Notification.countDocuments(filter),

    Notification.countDocuments({
      recipientId: userId,
      isRead: false,
    }),
  ]);

  return {
    notifications,
    total,
    unreadCount,
    currentPage: page,
    totalPages: Math.ceil(total / limit),
  };
};

// MARK SINGLE NOTIFICATION AS READ
export const markNotificationAsRead = async (notificationId, userId) => {
  if (!mongoose.Types.ObjectId.isValid(notificationId)) {
    const error = new Error("Invalid notification ID");
    error.statusCode = 400;
    throw error;
  }

  const notification = await Notification.findOneAndUpdate(
    {
      _id: notificationId,
      recipientId: userId,
    },
    {
      isRead: true,
      readAt: new Date(),
    },
    {
      new: true,
      runValidators: true,
    }
  );

  if (!notification) {
    const error = new Error("Notification not found");
    error.statusCode = 404;
    throw error;
  }

  return notification;
};

// MARK ALL NOTIFICATIONS AS READ
export const markAllNotificationsAsRead = async (userId) => {
  const result = await Notification.updateMany(
    {
      recipientId: userId,
      isRead: false,
    },
    {
      isRead: true,
      readAt: new Date(),
    }
  );

  return {
    modifiedCount: result.modifiedCount,
  };
};

// GET UNREAD NOTIFICATION COUNT
export const getUnreadNotificationCount = async (userId) => {
  return await Notification.countDocuments({
    recipientId: userId,
    isRead: false,
  });
};
