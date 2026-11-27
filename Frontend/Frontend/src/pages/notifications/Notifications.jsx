import { useEffect, useState } from "react";
import MainLayout from "../../components/layout/MainLayout";
import {
  getNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
} from "../../features/notifications/notificationService";
import {
  Bell,
  CheckCheck,
  Check,
  RefreshCw,
} from "lucide-react";

function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getNotifications({ page: 1, limit: 20 });
      const data = response.data || {};

      setNotifications(data.notifications || []);
      setUnreadCount(data.unreadCount || 0);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to load notifications."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const handleMarkAsRead = async (notificationId) => {
    try {
      await markNotificationAsRead(notificationId);

      setNotifications((previous) =>
        previous.map((notification) =>
          notification._id === notificationId
            ? { ...notification, isRead: true }
            : notification
        )
      );

      setUnreadCount((previous) => Math.max(0, previous - 1));
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to mark notification as read."
      );
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await markAllNotificationsAsRead();

      setNotifications((previous) =>
        previous.map((notification) => ({
          ...notification,
          isRead: true,
        }))
      );

      setUnreadCount(0);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to mark all as read."
      );
    }
  };

  return (
    <MainLayout>
      <div className="p-4 md:p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">
              Notifications
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              Stay updated with your ticket activities.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="bg-red-50 text-red-600 px-3 py-2 rounded-lg text-sm font-medium">
              {unreadCount} unread
            </span>

            <button
              onClick={fetchNotifications}
              className="flex items-center gap-2 px-3 py-2 border rounded-lg text-sm hover:bg-gray-50"
            >
              <RefreshCw size={16} />
              Refresh
            </button>

            <button
              onClick={handleMarkAllAsRead}
              disabled={unreadCount === 0}
              className="flex items-center gap-2 px-3 py-2 bg-red-600 text-white rounded-lg text-sm hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <CheckCheck size={16} />
              Mark all as read
            </button>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 p-3 rounded-lg text-sm">
            {error}
          </div>
        )}

        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
          {loading ? (
            <div className="p-10 text-center text-gray-500">
              Loading notifications...
            </div>
          ) : notifications.length === 0 ? (
            <div className="p-10 text-center">
              <Bell className="mx-auto text-gray-300 mb-3" size={40} />
              <h3 className="font-semibold text-gray-700">
                No notifications yet
              </h3>
              <p className="text-sm text-gray-500 mt-1">
                New ticket updates will appear here.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {notifications.map((notification) => (
                <div
                  key={notification._id}
                  className={`p-4 flex items-start gap-4 ${
                    notification.isRead ? "bg-white" : "bg-red-50/50"
                  }`}
                >
                  <div
                    className={`p-3 rounded-full ${
                      notification.isRead
                        ? "bg-gray-100 text-gray-500"
                        : "bg-red-100 text-red-600"
                    }`}
                  >
                    <Bell size={20} />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold text-gray-800">
                        {notification.title}
                      </h3>

                      {!notification.isRead && (
                        <span className="w-2 h-2 rounded-full bg-red-500" />
                      )}
                    </div>

                    <p className="text-sm text-gray-600 mt-1">
                      {notification.message}
                    </p>

                    {notification.ticketId && (
                      <p className="text-xs text-gray-500 mt-2">
                        Ticket:{" "}
                        {notification.ticketId.ticketNumber ||
                          notification.ticketId._id}
                      </p>
                    )}

                    <p className="text-xs text-gray-400 mt-2">
                      {new Date(notification.createdAt).toLocaleString()}
                    </p>
                  </div>

                  {!notification.isRead && (
                    <button
                      onClick={() => handleMarkAsRead(notification._id)}
                      title="Mark as read"
                      className="p-2 text-gray-500 hover:text-green-600 hover:bg-green-50 rounded-lg"
                    >
                      <Check size={18} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </MainLayout>
  );
}

export default Notifications;