
import { Routes, Route, Navigate } from "react-router-dom";

import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";
import VerifyOtp from "../pages/auth/VerifyOtp";
import ForgotPassword from "../pages/auth/ForgotPassword";
import VerifyResetOtp from "../pages/auth/VerifyResetOtp";
import ResetPassword from "../pages/auth/ResetPassword";

import Dashboard from "../pages/dashboard/Dashboard.jsx";
import Tickets from "../pages/tickets/Tickets.jsx";
import CreateTicket from "../pages/tickets/CreateTicket.jsx";
import TicketDetails from "../pages/tickets/TicketDetails.jsx";
import UserManagement from "../pages/users/UserManagement";
import CategoryManagement from "../pages/categories/CategoryManagement";
import Settings from "../pages/settings/Settings";
import Notifications from "../pages/notifications/Notifications";

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />

      {/* Authentication */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/verify-otp" element={<VerifyOtp />} />

      {/* Password Recovery */}
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/verify-reset-otp" element={<VerifyResetOtp />} />
      <Route path="/reset-password" element={<ResetPassword />} />

      {/* Application */}
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/tickets" element={<Tickets />} />
      <Route path="/tickets/create" element={<CreateTicket />} />
      <Route path="/tickets/:id" element={<TicketDetails />} />
      <Route path="/users" element={<UserManagement />} />
      <Route path="/categories" element={<CategoryManagement />} />
      <Route path="/settings" element={<Settings />} />
      <Route path="/notifications" element={<Notifications />} />

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default AppRoutes;
