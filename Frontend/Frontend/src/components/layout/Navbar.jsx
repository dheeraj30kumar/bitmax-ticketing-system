import {
  Bell,
  Search,
  UserCircle,
  LogOut,
  Menu,
} from "lucide-react";

import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";

import API from "../../services/api";
import { logout } from "../../features/auth/authSlice";

import {
  getUnreadNotificationCount,
} from "../../features/notifications/notificationService";

import {
  setUnreadCount,
  clearNotifications,
} from "../../features/notifications/notificationSlice";

function Navbar({ onMenuClick }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [loggingOut, setLoggingOut] = useState(false);

  const user = useSelector((state) => state.auth.user);

  const unreadCount = useSelector(
    (state) => state.notifications.unreadCount
  );

  useEffect(() => {
    let isMounted = true;

    const fetchUnreadCount = async () => {
      try {
        const response = await getUnreadNotificationCount();

        const count =
          response?.data?.unreadCount ??
          response?.data?.count ??
          response?.unreadCount ??
          response?.count ??
          (typeof response?.data === "number" ? response.data : 0);

        if (isMounted) {
          dispatch(setUnreadCount(Number(count) || 0));
        }
      } catch (error) {
        console.error("Failed to fetch unread notifications:", error);
      }
    };

    fetchUnreadCount();

    return () => {
      isMounted = false;
    };
  }, [dispatch]);

  const handleLogout = async () => {
    if (loggingOut) return;

    setLoggingOut(true);

    try {
      // Revoke refresh-token session on backend
      await API.post("/auth/logout");
    } catch (error) {
      console.error("Backend logout failed:", error);
    } finally {
      // Always clear frontend authentication
      localStorage.removeItem("accessToken");

      dispatch(logout());
      dispatch(clearNotifications());

      navigate("/login", { replace: true });

      setLoggingOut(false);
    }
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full shrink-0 items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 sm:h-20 sm:px-6 lg:px-8">

      {/* Left Section */}
      <div className="flex min-w-0 flex-1 items-center gap-3">

        {/* Mobile Menu */}
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
          className="flex shrink-0 items-center justify-center rounded-lg p-2 text-slate-600 transition hover:bg-slate-100 hover:text-blue-600 md:hidden"
        >
          <Menu size={23} />
        </button>

        {/* Search */}
        <div className="relative hidden w-full max-w-xs md:block">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="text"
            placeholder="Search anything..."
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        {/* Mobile Brand */}
        <div className="min-w-0 md:hidden">
          <h1 className="truncate text-lg font-bold text-slate-800">
            BitMax
          </h1>
          <p className="text-[10px] text-slate-500">
            Support System
          </p>
        </div>
      </div>

      {/* Right Section */}
      <div className="flex shrink-0 items-center gap-3 sm:gap-5">

        {/* Notifications */}
        <button
          type="button"
          onClick={() => navigate("/notifications")}
          title="Notifications"
          aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ""}`}
          className="relative flex items-center justify-center rounded-lg p-2 text-slate-500 transition hover:bg-blue-50 hover:text-blue-600"
        >
          <Bell size={21} />

          {unreadCount > 0 && (
            <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-white bg-red-500 px-1 text-[10px] font-bold text-white">
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </button>

        {/* User Profile */}
        <div className="flex min-w-0 items-center gap-2 border-l border-slate-200 pl-3 sm:gap-3 sm:pl-5">
          <UserCircle
            size={32}
            className="shrink-0 text-slate-400 sm:size-9"
          />

          <div className="hidden min-w-0 sm:block">
            <p className="max-w-32 truncate text-sm font-semibold text-slate-800">
              {user?.name || "User"}
            </p>

            <p className="text-xs capitalize text-slate-500">
              {user?.role || "User"}
            </p>
          </div>
        </div>

        {/* Logout */}
        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          title="Logout"
          aria-label="Logout"
          className="flex shrink-0 items-center justify-center gap-2 rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50 sm:px-3 sm:py-2"
        >
          <LogOut size={17} />

          <span className="hidden text-sm font-medium sm:inline">
            {loggingOut ? "Logging out..." : "Logout"}
          </span>
        </button>
      </div>
    </header>
  );
}

export default Navbar;