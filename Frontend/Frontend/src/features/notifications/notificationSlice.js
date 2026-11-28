
import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  notifications: [],
  unreadCount: 0,
  loading: false,
  error: null,
};

const notificationSlice = createSlice({
  name: "notifications",
  initialState,

  reducers: {
    // Store notification list and unread count
    setNotifications: (state, action) => {
      state.notifications = action.payload.notifications || [];
      state.unreadCount = action.payload.unreadCount ?? 0;
      state.error = null;
    },

    // Update unread count globally
    setUnreadCount: (state, action) => {
      state.unreadCount = Math.max(0, action.payload);
    },

    // Mark one notification as read
    markNotificationRead: (state, action) => {
      const notification = state.notifications.find(
        (item) => item._id === action.payload
      );

      if (notification && !notification.isRead) {
        notification.isRead = true;
        state.unreadCount = Math.max(0, state.unreadCount - 1);
      }
    },

    // Mark all notifications as read
    markAllNotificationsRead: (state) => {
      state.notifications.forEach((notification) => {
        notification.isRead = true;
      });

      state.unreadCount = 0;
    },

    // Loading state
    setNotificationLoading: (state, action) => {
      state.loading = action.payload;
    },

    // Error state
    setNotificationError: (state, action) => {
      state.error = action.payload;
    },

    // Clear notification state on logout
    clearNotifications: (state) => {
      state.notifications = [];
      state.unreadCount = 0;
      state.loading = false;
      state.error = null;
    },
  },
});

export const {
  setNotifications,
  setUnreadCount,
  markNotificationRead,
  markAllNotificationsRead,
  setNotificationLoading,
  setNotificationError,
  clearNotifications,
} = notificationSlice.actions;

export default notificationSlice.reducer;
