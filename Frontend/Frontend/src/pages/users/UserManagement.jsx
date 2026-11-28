import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import {
  Users,
  UserCheck,
  UserX,
  Search,
  RefreshCw,
  ShieldCheck,
  Shield,
  ChevronLeft,
  ChevronRight,
  Filter,
  CheckCircle2,
  XCircle,
  UserCog,
} from "lucide-react";

import MainLayout from "../../components/layout/MainLayout";
import {
  getUsers,
  updateUserRole,
  updateUserStatus,
} from "../../features/users/userService";

function UserManagement() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [updatingUser, setUpdatingUser] = useState(null);

  const currentUser = useSelector((state) => state.auth.user);

  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState(null);

  // FETCH USERS
  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getUsers({
        page: currentPage,
        limit: 10,
        search: search.trim(),
        role: roleFilter === "all" ? undefined : roleFilter,
        isActive:
          statusFilter === "all" ? undefined : statusFilter === "active",
      });

      if (response.success) {
        setUsers(response.users || []);
        setPagination(response.pagination || null);
      } else {
        setError(response.message || "Failed to fetch users");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Unable to fetch users");
    } finally {
      setLoading(false);
    }
  };

  // UPDATE USER ROLE
  const handleRoleChange = async (userId, newRole) => {
    if (userId === currentUser?._id) {
      setError("You cannot change your own admin role.");
      return;
    }

    try {
      setError("");
      setUpdatingUser(userId);

      const response = await updateUserRole(userId, newRole);

      if (response.success) {
        await fetchUsers();
      } else {
        setError(response.message || "Failed to update user role");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Unable to update user role");
    } finally {
      setUpdatingUser(null);
    }
  };

  // UPDATE USER STATUS
  const handleStatusChange = async (userId, isActive) => {
    if (userId === currentUser?._id && !isActive) {
      setError("You cannot deactivate your own account.");
      return;
    }

    try {
      setError("");
      setUpdatingUser(userId);

      const response = await updateUserStatus(userId, isActive);

      if (response.success) {
        await fetchUsers();
      } else {
        setError(response.message || "Failed to update user status");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Unable to update user status");
    } finally {
      setUpdatingUser(null);
    }
  };

  // FETCH WHEN FILTERS OR PAGE CHANGE
  useEffect(() => {
    fetchUsers();
  }, [currentPage, search, roleFilter, statusFilter]);

  // CLEAR FILTERS
  const clearFilters = () => {
    setSearch("");
    setRoleFilter("all");
    setStatusFilter("all");
    setCurrentPage(1);
  };

  const totalUsers = pagination?.totalUsers ?? users.length;
  const activeUsers = users.filter((user) => user.isActive).length;
  const inactiveUsers = users.filter((user) => !user.isActive).length;
  const verifiedUsers = users.filter((user) => user.isVerified).length;

  const getRoleStyle = (role) => {
    switch (role) {
      case "admin":
        return "bg-purple-50 text-purple-700 ring-purple-200";
      case "agent":
        return "bg-blue-50 text-blue-700 ring-blue-200";
      default:
        return "bg-slate-100 text-slate-700 ring-slate-200";
    }
  };
  const getRoleDetails = (role) => {
    switch (role) {
      case "admin":
        return {
          label: "Administrator",
          icon: Crown,
          style: "bg-purple-50 text-purple-700 border-purple-200",
          iconStyle: "bg-purple-100 text-purple-700",
        };

      case "agent":
        return {
          label: "Support Agent",
          icon: Headset,
          style: "bg-blue-50 text-blue-700 border-blue-200",
          iconStyle: "bg-blue-100 text-blue-700",
        };

      default:
        return {
          label: "Customer",
          icon: Users,
          style: "bg-slate-50 text-slate-700 border-slate-200",
          iconStyle: "bg-slate-100 text-slate-600",
        };
    }
  };

  const getInitials = (name) => {
    return (name || "U")
      .split(" ")
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
  };

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* PAGE HEADER */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Users size={16} />
              <span>Administration</span>
              <span>/</span>
              <span className="text-blue-600">User Management</span>
            </div>

            <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-800">
              User Management
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Manage users, permissions, roles and account status.
            </p>
          </div>

          <button
            type="button"
            onClick={fetchUsers}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>

        {/* SUMMARY CARDS */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  Total Users
                </p>
                <h2 className="mt-2 text-2xl font-bold text-slate-800">
                  {totalUsers}
                </h2>
              </div>
              <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                <Users size={22} />
              </div>
            </div>
            <p className="mt-3 text-xs text-slate-400">
              Registered platform users
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  Active Users
                </p>
                <h2 className="mt-2 text-2xl font-bold text-green-600">
                  {activeUsers}
                </h2>
              </div>
              <div className="rounded-xl bg-green-50 p-3 text-green-600">
                <UserCheck size={22} />
              </div>
            </div>
            <p className="mt-3 text-xs text-slate-400">
              Active on current page
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  Inactive Users
                </p>
                <h2 className="mt-2 text-2xl font-bold text-red-600">
                  {inactiveUsers}
                </h2>
              </div>
              <div className="rounded-xl bg-red-50 p-3 text-red-600">
                <UserX size={22} />
              </div>
            </div>
            <p className="mt-3 text-xs text-slate-400">
              Deactivated on current page
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  Verified Users
                </p>
                <h2 className="mt-2 text-2xl font-bold text-indigo-600">
                  {verifiedUsers}
                </h2>
              </div>
              <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                <ShieldCheck size={22} />
              </div>
            </div>
            <p className="mt-3 text-xs text-slate-400">
              Verified on current page
            </p>
          </div>
        </div>

        {/* ERROR MESSAGE */}
        {error && (
          <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <XCircle size={18} className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* USERS TABLE CARD */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          {/* TABLE HEADER */}
          <div className="flex flex-col gap-4 border-b border-slate-200 p-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-lg font-semibold text-slate-800">
                All Users
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                View and manage registered accounts.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              {/* SEARCH */}
              <div className="relative">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setCurrentPage(1);
                  }}
                  placeholder="Search users..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-100 sm:w-56"
                />
              </div>

              {/* ROLE FILTER */}
              <select
                value={roleFilter}
                onChange={(e) => {
                  setRoleFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
              >
                <option value="all">All Roles</option>
                <option value="customer">Customer</option>
                <option value="agent">Agent</option>
                <option value="admin">Admin</option>
              </select>

              {/* STATUS FILTER */}
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>

              {/* CLEAR FILTERS */}
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
              >
                <Filter size={15} />
                Clear
              </button>
            </div>
          </div>

          {/* TABLE */}
          {loading ? (
            <div className="flex flex-col items-center justify-center gap-3 py-16">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />
              <p className="text-sm text-slate-500">Loading users...</p>
            </div>
          ) : users.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
              <div className="rounded-full bg-slate-100 p-4 text-slate-400">
                <Users size={28} />
              </div>
              <h3 className="mt-4 font-semibold text-slate-700">
                No users found
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Try changing your search or filters.
              </p>
              <button
                type="button"
                onClick={clearFilters}
                className="mt-4 text-sm font-semibold text-blue-600 hover:text-blue-700"
              >
                Clear all filters
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-6 py-4">User</th>
                    <th className="px-5 py-4">Phone</th>
                    <th className="px-5 py-4">Role</th>
                    <th className="px-5 py-4">Verification</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Joined</th>
                    <th className="px-5 py-4">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {users.map((user) => (
                    <tr
                      key={user._id}
                      className="transition hover:bg-slate-50/80"
                    >
                      {/* USER */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-50 text-sm font-bold text-blue-700">
                            {getInitials(user.name)}
                          </div>

                          <div className="min-w-0">
                            <p className="truncate font-semibold text-slate-800">
                              {user.name}
                              {user._id === currentUser?._id && (
                                <span className="ml-2 text-xs font-normal text-blue-600">
                                  You
                                </span>
                              )}
                            </p>
                            <p className="truncate text-xs text-slate-500">
                              {user.email}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* PHONE */}
                      <td className="px-5 py-4 text-slate-600">
                        {user.phone || "—"}
                      </td>

                      {/* ROLE */}

                      {/* ROLE */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <span
                            className={`inline-flex min-w-[76px] items-center justify-center rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${
                              user.role === "admin"
                                ? "bg-purple-50 text-purple-700"
                                : user.role === "agent"
                                  ? "bg-blue-50 text-blue-700"
                                  : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {user.role}
                          </span>

                          <select
                            value={user.role}
                            disabled={
                              user._id === currentUser?._id ||
                              updatingUser === user._id
                            }
                            onChange={(e) =>
                              handleRoleChange(user._id, e.target.value)
                            }
                            className="w-[105px] rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs font-medium text-slate-600 outline-none transition hover:border-blue-300 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:opacity-50"
                            aria-label={`Change role for ${user.name}`}
                          >
                            <option value="customer">Customer</option>
                            <option value="agent">Agent</option>
                            <option value="admin">Admin</option>
                          </select>

                          {updatingUser === user._id && (
                            <RefreshCw
                              size={13}
                              className="shrink-0 animate-spin text-blue-600"
                            />
                          )}
                        </div>
                      </td>

                      {/* VERIFICATION */}
                      <td className="px-5 py-4">
                        {user.isVerified ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-green-50 px-2.5 py-1 text-xs font-medium text-green-700">
                            <CheckCircle2 size={14} />
                            Verified
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700">
                            <Shield size={14} />
                            Unverified
                          </span>
                        )}
                      </td>

                      {/* STATUS */}
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
                            user.isActive
                              ? "bg-green-50 text-green-700"
                              : "bg-red-50 text-red-700"
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              user.isActive ? "bg-green-500" : "bg-red-500"
                            }`}
                          />
                          {user.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>

                      {/* JOINED DATE */}
                      <td className="whitespace-nowrap px-5 py-4 text-slate-500">
                        {user.createdAt
                          ? new Date(user.createdAt).toLocaleDateString()
                          : "—"}
                      </td>

                      {/* ACTION */}
                      <td className="px-5 py-4">
                        <button
                          type="button"
                          disabled={
                            user._id === currentUser?._id ||
                            updatingUser === user._id
                          }
                          onClick={() =>
                            handleStatusChange(user._id, !user.isActive)
                          }
                          className={`inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-2 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-40 ${
                            user.isActive
                              ? "bg-red-50 text-red-600 hover:bg-red-100"
                              : "bg-green-50 text-green-700 hover:bg-green-100"
                          }`}
                        >
                          {updatingUser === user._id ? (
                            <RefreshCw size={13} className="animate-spin" />
                          ) : (
                            <UserCog size={14} />
                          )}

                          {user.isActive ? "Deactivate" : "Activate"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* TABLE FOOTER */}
          {!loading && !error && users.length > 0 && (
            <div className="flex flex-col gap-3 border-t border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-slate-500">
                Showing{" "}
                <span className="font-semibold text-slate-700">
                  {users.length}
                </span>{" "}
                users on this page of{" "}
                <span className="font-semibold text-slate-700">
                  {totalUsers}
                </span>{" "}
                total
              </p>

              {pagination && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={currentPage <= 1 || loading}
                    onClick={() => setCurrentPage((prev) => prev - 1)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronLeft size={16} />
                    Previous
                  </button>

                  <span className="rounded-lg bg-blue-50 px-3 py-2 text-sm font-semibold text-blue-700">
                    {pagination.currentPage} / {pagination.totalPages}
                  </span>

                  <button
                    type="button"
                    disabled={currentPage >= pagination.totalPages || loading}
                    onClick={() => setCurrentPage((prev) => prev + 1)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next
                    <ChevronRight size={16} />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </MainLayout>
  );
}

export default UserManagement;
