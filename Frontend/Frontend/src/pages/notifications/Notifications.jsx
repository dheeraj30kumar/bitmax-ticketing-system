
import { useCallback, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  Bell,
  CheckCheck,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  Clock,
  Ticket,
  ArrowRight,
  Inbox,
} from "lucide-react";

import MainLayout from "../../components/layout/MainLayout";
import {
  getNotifications,
  markNotificationAsRead as markNotificationAsReadAPI,
  markAllNotificationsAsRead as markAllNotificationsAsReadAPI,
} from "../../features/notifications/notificationService";

import {
  setNotifications,
  markNotificationRead,
  markAllNotificationsRead,
  setNotificationLoading,
  setNotificationError,
} from "../../features/notifications/notificationSlice";

function Notifications() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const {
    notifications,
    unreadCount,
    loading,
    error,
  } = useSelector((state) => state.notifications);

  const [refreshing, setRefreshing] = useState(false);
  const [markingAll, setMarkingAll] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);

  const fetchNotifications = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        dispatch(setNotificationLoading(true));
      }

      dispatch(setNotificationError(null));

      try {
        const response = await getNotifications({
          page: 1,
          limit: 20,
        });

        const data = response.data || {};

        dispatch(
          setNotifications({
            notifications: data.notifications || [],
            unreadCount: data.unreadCount || 0,
          })
        );
      } catch (err) {
        dispatch(
          setNotificationError(
            err.response?.data?.message ||
              "Unable to load notifications. Please try again."
          )
        );
      } finally {
        dispatch(setNotificationLoading(false));
        setRefreshing(false);
      }
    },
    [dispatch]
  );

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const handleMarkAsRead = async (notificationId) => {
    if (updatingId === notificationId) return;

    const notification = notifications.find(
      (item) => item._id === notificationId
    );

    if (!notification || notification.isRead) return;

    setUpdatingId(notificationId);

    try {
      await markNotificationAsReadAPI(notificationId);
      dispatch(markNotificationRead(notificationId));
    } catch (err) {
      dispatch(
        setNotificationError(
          err.response?.data?.message ||
            "Unable to update this notification."
        )
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const handleMarkAllAsRead = async () => {
    if (markingAll || unreadCount === 0) return;

    setMarkingAll(true);

    try {
      await markAllNotificationsAsReadAPI();
      dispatch(markAllNotificationsRead());
    } catch (err) {
      dispatch(
        setNotificationError(
          err.response?.data?.message ||
            "Unable to mark all notifications as read."
        )
      );
    } finally {
      setMarkingAll(false);
    }
  };

  const handleNotificationClick = async (notification) => {
    if (!notification.isRead) {
      await handleMarkAsRead(notification._id);
    }

    const ticketId =
      typeof notification.ticketId === "object"
        ? notification.ticketId?._id
        : notification.ticketId;

    if (ticketId) {
      navigate(`/tickets/${ticketId}`);
    }
  };

  const formatDate = (date) => {
    if (!date) return "";

    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getNotificationTitle = (notification) =>
    notification.title || "Notification";

  const getNotificationMessage = (notification) =>
    notification.message || notification.description || "";

  return (
    <MainLayout>
      <div className="min-h-screen bg-slate-50 px-4 py-6 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl space-y-6">

          {/* Header */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-blue-100 p-3 text-blue-700">
                  <Bell size={23} />
                </div>

                <div>
                  <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                    Notifications
                  </h1>
                  <p className="mt-1 text-sm text-slate-500">
                    Stay updated with your latest ticket activities.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => fetchNotifications(true)}
                disabled={refreshing}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <RefreshCw
                  size={16}
                  className={refreshing ? "animate-spin" : ""}
                />
                Refresh
              </button>

              <button
                onClick={handleMarkAllAsRead}
                disabled={markingAll || unreadCount === 0}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <CheckCheck size={16} />
                {markingAll ? "Updating..." : "Mark all as read"}
              </button>
            </div>
          </div>

          {/* Summary */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">
                    Total Notifications
                  </p>
                  <p className="mt-2 text-3xl font-bold text-slate-900">
                    {notifications.length}
                  </p>
                </div>
                <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                  <Bell size={22} />
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">
                    Unread Notifications
                  </p>
                  <p className="mt-2 text-3xl font-bold text-slate-900">
                    {unreadCount}
                  </p>
                </div>
                <div className="rounded-xl bg-amber-50 p-3 text-amber-600">
                  <Clock size={22} />
                </div>
              </div>
            </div>
          </div>

          {/* Error */}
          {error && (
            <div
              role="alert"
              className="flex items-start justify-between gap-3 rounded-lg border border-red-200 bg-red-50 p-4"
            >
              <div className="flex items-start gap-2 text-sm text-red-700">
                <AlertCircle size={18} className="mt-0.5 shrink-0" />
                <span>{error}</span>
              </div>

              <button
                onClick={() => dispatch(setNotificationError(null))}
                className="text-sm font-medium text-red-700 hover:text-red-900"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* Notification List */}
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <div>
                <h2 className="font-semibold text-slate-900">
                  Recent Activity
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Your latest notifications and updates
                </p>
              </div>

              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                {notifications.length} items
              </span>
            </div>

            {loading ? (
              <div className="flex flex-col items-center justify-center py-16">
                <RefreshCw
                  size={28}
                  className="animate-spin text-blue-600"
                />
                <p className="mt-3 text-sm text-slate-500">
                  Loading notifications...
                </p>
              </div>
            ) : notifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
                <div className="rounded-full bg-slate-100 p-5 text-slate-400">
                  <Inbox size={30} />
                </div>
                <h3 className="mt-4 font-semibold text-slate-800">
                  No notifications yet
                </h3>
                <p className="mt-1 max-w-sm text-sm text-slate-500">
                  When there are updates to your tickets, they will appear here.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {notifications.map((notification) => {
                  const isUnread = !notification.isRead;

                  return (
                    <div
                      key={notification._id}
                      className={`flex gap-4 px-5 py-5 transition hover:bg-slate-50 ${
                        isUnread ? "bg-blue-50/40" : "bg-white"
                      }`}
                    >
                      <div
                        className={`mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                          isUnread
                            ? "bg-blue-100 text-blue-700"
                            : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        <Ticket size={19} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3
                            className={`text-sm ${
                              isUnread
                                ? "font-semibold text-slate-900"
                                : "font-medium text-slate-700"
                            }`}
                          >
                            {getNotificationTitle(notification)}
                          </h3>

                          {isUnread && (
                            <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[11px] font-semibold text-blue-700">
                              New
                            </span>
                          )}
                        </div>

                        <p className="mt-1 break-words text-sm leading-6 text-slate-600">
                          {getNotificationMessage(notification)}
                        </p>

                        <div className="mt-3 flex flex-wrap items-center gap-3">
                          <span className="text-xs text-slate-400">
                            {formatDate(
                              notification.createdAt ||
                                notification.updatedAt
                            )}
                          </span>

                          <button
                            onClick={() =>
                              handleNotificationClick(notification)
                            }
                            className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 transition hover:text-blue-800"
                          >
                            View details
                            <ArrowRight size={13} />
                          </button>

                          {isUnread && (
                            <button
                              onClick={() =>
                                handleMarkAsRead(notification._id)
                              }
                              disabled={updatingId === notification._id}
                              className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 transition hover:text-blue-600 disabled:opacity-50"
                            >
                              <CheckCircle2 size={13} />
                              {updatingId === notification._id
                                ? "Updating..."
                                : "Mark as read"}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </MainLayout>
  );
}

export default Notifications;
