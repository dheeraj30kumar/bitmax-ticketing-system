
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

  const getInitials = (name) =>
    (name || "U")
      .split(" ")
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

  const getRoleStyle = (role) => {
    switch (role) {
      case "admin":
        return "bg-purple-50 text-purple-700";
      case "agent":
        return "bg-blue-50 text-blue-700";
      default:
        return "bg-slate-100 text-slate-600";
    }
  };

  const formatDate = (date) =>
    date ? new Date(date).toLocaleDateString() : "—";

  // SUMMARY CARD
  const SummaryCard = ({ title, value, description, icon: Icon, color }) => (
    <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <h2 className={`mt-2 text-2xl font-bold ${color}`}>
            {value}
          </h2>
        </div>

        <div className="shrink-0 rounded-xl bg-slate-50 p-3 text-slate-600">
          <Icon size={22} />
        </div>
      </div>

      <p className="mt-3 text-xs text-slate-400">{description}</p>
    </div>
  );

  // USER AVATAR
  const UserAvatar = ({ user }) => (
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-50 text-sm font-bold text-blue-700">
      {getInitials(user.name)}
    </div>
  );

  // ROLE SELECT
  const RoleSelect = ({ user }) => (
    <div className="flex min-w-0 items-center gap-2">
      <span
        className={`inline-flex shrink-0 items-center justify-center rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${getRoleStyle(
          user.role
        )}`}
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
        className="min-w-0 max-w-32 rounded-lg border border-slate-200 bg-white px-2 py-2 text-xs font-medium text-slate-600 outline-none transition hover:border-blue-300 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:opacity-50"
        aria-label={`Change role for ${user.name}`}
      >
        <option value="customer">Customer</option>
        <option value="agent">Agent</option>
        <option value="admin">Admin</option>
      </select>

      {updatingUser === user._id && (
        <RefreshCw
          size={14}
          className="shrink-0 animate-spin text-blue-600"
        />
      )}
    </div>
  );

  // STATUS BADGE
  const StatusBadge = ({ isActive }) => (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
        isActive
          ? "bg-green-50 text-green-700"
          : "bg-red-50 text-red-700"
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          isActive ? "bg-green-500" : "bg-red-500"
        }`}
      />
      {isActive ? "Active" : "Inactive"}
    </span>
  );

  // STATUS ACTION BUTTON
  const StatusAction = ({ user }) => (
    <button
      type="button"
      disabled={
        user._id === currentUser?._id ||
        updatingUser === user._id
      }
      onClick={() =>
        handleStatusChange(user._id, !user.isActive)
      }
      className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-40 ${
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
  );

  return (
    <MainLayout>
      <div className="mx-auto w-full min-w-0 max-w-[1600px] space-y-5 sm:space-y-6">

        {/* PAGE HEADER */}
        <div className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 sm:text-sm">
              <Users size={16} />
              <span>Administration</span>
              <span>/</span>
              <span className="font-medium text-blue-600">
                User Management
              </span>
            </div>

            <h1 className="mt-2 break-words text-xl font-bold tracking-tight text-slate-800 sm:text-2xl">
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
            className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-50 sm:w-auto"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        {/* SUMMARY CARDS */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4 sm:gap-4">
          <SummaryCard
            title="Total Users"
            value={totalUsers}
            description="Registered platform users"
            icon={Users}
            color="text-blue-600"
          />

          <SummaryCard
            title="Active Users"
            value={activeUsers}
            description="Active on current page"
            icon={UserCheck}
            color="text-green-600"
          />

          <SummaryCard
            title="Inactive Users"
            value={inactiveUsers}
            description="Deactivated on current page"
            icon={UserX}
            color="text-red-600"
          />

          <SummaryCard
            title="Verified Users"
            value={verifiedUsers}
            description="Verified on current page"
            icon={ShieldCheck}
            color="text-indigo-600"
          />
        </div>

        {/* ERROR MESSAGE */}
        {error && (
          <div className="flex min-w-0 items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700 sm:p-4">
            <XCircle size={18} className="mt-0.5 shrink-0" />
            <span className="min-w-0 break-words">{error}</span>
          </div>
        )}

        {/* USERS CARD */}
        <div className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

          {/* CARD HEADER */}
          <div className="border-b border-slate-200 p-4 sm:p-5">
            <div className="mb-4">
              <h2 className="text-base font-semibold text-slate-800 sm:text-lg">
                All Users
              </h2>
              <p className="mt-1 text-xs text-slate-500 sm:text-sm">
                View and manage registered accounts.
              </p>
            </div>

            {/* FILTERS */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(200px,1fr)_160px_160px_auto]">

              {/* SEARCH */}
              <div className="relative min-w-0">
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
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-100"
                />
              </div>

              {/* ROLE FILTER */}
              <select
                value={roleFilter}
                onChange={(e) => {
                  setRoleFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full min-w-0 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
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
                className="w-full min-w-0 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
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
                Clear Filters
              </button>
            </div>
          </div>

          {/* LOADING */}
          {loading ? (
            <div className="flex flex-col items-center justify-center gap-3 py-16">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />
              <p className="text-sm text-slate-500">
                Loading users...
              </p>
            </div>
          ) : users.length === 0 ? (
            /* EMPTY STATE */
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
            <>
              {/* MOBILE USER CARDS */}
              <div className="space-y-3 p-3 md:hidden">
                {users.map((user) => (
                  <div
                    key={user._id}
                    className="min-w-0 rounded-xl border border-slate-200 bg-white p-4"
                  >
                    {/* USER DETAILS */}
                    <div className="flex min-w-0 items-center gap-3">
                      <UserAvatar user={user} />

                      <div className="min-w-0 flex-1">
                        <p className="break-words text-sm font-semibold text-slate-800">
                          {user.name || "Unknown User"}

                          {user._id === currentUser?._id && (
                            <span className="ml-1.5 text-xs font-normal text-blue-600">
                              (You)
                            </span>
                          )}
                        </p>

                        <p className="break-all text-xs text-slate-500">
                          {user.email}
                        </p>
                      </div>
                    </div>

                    {/* USER INFORMATION */}
                    <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4">
                      <div className="min-w-0">
                        <p className="text-xs text-slate-400">Phone</p>
                        <p className="mt-1 break-words text-sm font-medium text-slate-700">
                          {user.phone || "—"}
                        </p>
                      </div>

                      <div className="min-w-0">
                        <p className="text-xs text-slate-400">Joined</p>
                        <p className="mt-1 text-sm font-medium text-slate-700">
                          {formatDate(user.createdAt)}
                        </p>
                      </div>

                      <div className="min-w-0">
                        <p className="mb-1.5 text-xs text-slate-400">
                          Verification
                        </p>

                        {user.isVerified ? (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-green-700">
                            <CheckCircle2 size={14} />
                            Verified
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-700">
                            <Shield size={14} />
                            Unverified
                          </span>
                        )}
                      </div>

                      <div className="min-w-0">
                        <p className="mb-1.5 text-xs text-slate-400">
                          Account Status
                        </p>
                        <StatusBadge isActive={user.isActive} />
                      </div>
                    </div>

                    {/* ROLE MANAGEMENT */}
                    <div className="mt-4 border-t border-slate-100 pt-4">
                      <p className="mb-2 text-xs font-medium text-slate-400">
                        Role Management
                      </p>
                      <RoleSelect user={user} />
                    </div>

                    {/* ACCOUNT ACTION */}
                    <div className="mt-3 flex justify-end">
                      <StatusAction user={user} />
                    </div>
                  </div>
                ))}
              </div>

              {/* DESKTOP TABLE */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full min-w-[950px] text-left text-sm">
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
                            <UserAvatar user={user} />

                            <div className="min-w-0 max-w-52">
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
                        <td className="px-5 py-4">
                          <RoleSelect user={user} />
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
                          <StatusBadge isActive={user.isActive} />
                        </td>

                        {/* JOINED */}
                        <td className="whitespace-nowrap px-5 py-4 text-slate-500">
                          {formatDate(user.createdAt)}
                        </td>

                        {/* ACTION */}
                        <td className="px-5 py-4">
                          <StatusAction user={user} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {/* TABLE FOOTER */}
          {!loading && !error && users.length > 0 && (
            <div className="flex flex-col gap-3 border-t border-slate-200 px-4 py-4 sm:px-5 md:flex-row md:items-center md:justify-between">
              <p className="text-center text-xs text-slate-500 sm:text-sm md:text-left">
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
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    disabled={currentPage <= 1 || loading}
                    onClick={() => setCurrentPage((prev) => prev - 1)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 sm:text-sm"
                  >
                    <ChevronLeft size={16} />
                    Previous
                  </button>

                  <span className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 sm:text-sm">
                    {pagination.currentPage} / {pagination.totalPages}
                  </span>

                  <button
                    type="button"
                    disabled={
                      currentPage >= pagination.totalPages || loading
                    }
                    onClick={() => setCurrentPage((prev) => prev + 1)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 sm:text-sm"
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
