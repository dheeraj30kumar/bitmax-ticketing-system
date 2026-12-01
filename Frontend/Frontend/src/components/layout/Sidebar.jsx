import {
  LayoutDashboard,
  Ticket,
  Users,
  Tags,
  Settings,
  LogOut,
  Headset,
  X,
} from "lucide-react";

import { NavLink, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import API from "../../services/api";

import { logout } from "../../features/auth/authSlice";
import { clearNotifications } from "../../features/notifications/notificationSlice";

const menuItems = [
  { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
  { name: "Tickets", path: "/tickets", icon: Ticket },
  { name: "Users", path: "/users", icon: Users },
  { name: "Categories", path: "/categories", icon: Tags },
];

function Sidebar({ isOpen, onClose }) {
  const user = useSelector((state) => state.auth.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await API.post("/auth/logout");
    } catch (error) {
      console.error("Backend logout failed:", error);
    } finally {
      localStorage.removeItem("accessToken");

      dispatch(logout());
      dispatch(clearNotifications());

      onClose?.();
      navigate("/login", { replace: true });
    }
  };

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition ${
      isActive
        ? "bg-blue-50 text-blue-600"
        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
    }`;

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-950/40 backdrop-blur-[2px] md:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex min-h-screen w-64 shrink-0 flex-col border-r border-slate-200 bg-white shadow-xl transition-transform duration-300 ease-in-out md:sticky md:top-0 md:z-30 md:translate-x-0 md:shadow-none ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Logo */}
        <div className="flex h-20 shrink-0 items-center justify-between border-b border-slate-200 px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white">
              <Headset size={23} />
            </div>

            <div>
              <h1 className="text-xl font-bold text-slate-800">
                BitMax
              </h1>
              <p className="text-xs text-slate-500">
                Support System
              </p>
            </div>
          </div>

          {/* Mobile Close Button */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation"
            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 md:hidden"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-2 overflow-y-auto px-4 py-6">
          <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Main Menu
          </p>

          {menuItems
            .filter(
              (item) => item.name !== "Users" || user?.role === "admin"
            )
            .map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.name}
                  to={item.path}
                  onClick={onClose}
                  className={linkClass}
                >
                  <Icon size={19} />
                  {item.name}
                </NavLink>
              );
            })}
        </nav>

        {/* Bottom Actions */}
        <div className="shrink-0 space-y-2 border-t border-slate-200 p-4">
          <NavLink
            to="/settings"
            onClick={onClose}
            className={linkClass}
          >
            <Settings size={19} />
            Settings
          </NavLink>

          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium text-red-600 transition hover:bg-red-50"
          >
            <LogOut size={19} />
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;