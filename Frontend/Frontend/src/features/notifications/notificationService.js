
import API from "../../services/api";

// GET ALL NOTIFICATIONS
export const getNotifications = async (params = {}) => {
  const response = await API.get("/notifications", { params });
  return response.data;
};

// GET UNREAD NOTIFICATION COUNT
export const getUnreadNotificationCount = async () => {
  const response = await API.get("/notifications/unread-count");
  return response.data;
};

// MARK SINGLE NOTIFICATION AS READ
export const markNotificationAsRead = async (notificationId) => {
  const response = await API.patch(
    `/notifications/${notificationId}/read`
  );
  return response.data;
};

// MARK ALL NOTIFICATIONS AS READ
export const markAllNotificationsAsRead = async () => {
  const response = await API.patch("/notifications/read-all");
  return response.data;
};
