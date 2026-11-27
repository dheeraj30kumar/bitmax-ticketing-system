
import { useEffect, useState } from "react";
import MainLayout from "../../components/layout/MainLayout";
import {
  getUsers,
  updateUserRole,
  updateUserStatus,
} from "../../features/users/userService";
import { useSelector } from "react-redux";

function UserManagement() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
    const currentUser = useSelector((state) => state.auth.user);

  // Pagination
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
          statusFilter === "all"
            ? undefined
            : statusFilter === "active",
      });

      if (response.success) {
        setUsers(response.users || []);
        setPagination(response.pagination || null);
      } else {
        setError(response.message || "Failed to fetch users");
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to fetch users"
      );
    } finally {
      setLoading(false);
    }
  };

  // UPDATE USER ROLE
  // UPDATE USER ROLE
const handleRoleChange = async (userId, newRole) => {
  if (userId === currentUser?._id) {
    setError("You cannot change your own admin role.");
    return;
  }

  try {
    setError("");

    const response = await updateUserRole(userId, newRole);

    if (response.success) {
      await fetchUsers();
    } else {
      setError(response.message || "Failed to update user role");
    }
  } catch (err) {
    setError(
      err.response?.data?.message || "Unable to update user role"
    );
  }
};
  // UPDATE USER STATUS
// UPDATE USER STATUS
const handleStatusChange = async (userId, isActive) => {
  // Prevent admin from deactivating their own account
  if (userId === currentUser?._id && !isActive) {
    setError("You cannot deactivate your own account.");
    return;
  }

  try {
    setError("");

    const response = await updateUserStatus(userId, isActive);

    if (response.success) {
      await fetchUsers();
    } else {
      setError(response.message || "Failed to update user status");
    }
  } catch (err) {
    setError(
      err.response?.data?.message || "Unable to update user status"
    );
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

  // SERVER-FILTERED USERS
  const filteredUsers = users;

  return (
    <MainLayout>
      <div>
        {/* PAGE HEADER */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-800">
            User Management
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Manage customers, agents, and administrators.
          </p>
        </div>

        {/* SUMMARY CARDS */}
        <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border bg-white p-5">
            <p className="text-sm text-slate-500">Total Users</p>
            <h2 className="mt-2 text-2xl font-bold text-slate-800">
              {pagination?.totalUsers ?? users.length}
            </h2>
          </div>

          <div className="rounded-xl border bg-white p-5">
            <p className="text-sm text-slate-500">
              Active Users (Current Page)
            </p>
            <h2 className="mt-2 text-2xl font-bold text-green-600">
              {users.filter((user) => user.isActive).length}
            </h2>
          </div>

          <div className="rounded-xl border bg-white p-5">
            <p className="text-sm text-slate-500">
              Verified Users (Current Page)
            </p>
            <h2 className="mt-2 text-2xl font-bold text-blue-600">
              {users.filter((user) => user.isVerified).length}
            </h2>
          </div>
        </div>

        {/* USERS TABLE */}
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          {/* SEARCH AND FILTERS */}
          <div className="flex flex-col gap-4 border-b border-slate-200 p-5 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="font-semibold text-slate-800">
              All Users ({pagination?.totalUsers ?? filteredUsers.length})
            </h2>

            <div className="flex flex-col gap-3 sm:flex-row">
              {/* SEARCH */}
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search name, email or phone..."
                className="w-full rounded-lg border border-slate-300 px-4 py-2 text-sm outline-none focus:border-blue-500 sm:w-64"
              />

              {/* ROLE FILTER */}
              <select
                value={roleFilter}
                onChange={(e) => {
                  setRoleFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full rounded-lg border border-slate-300 px-4 py-2 text-sm outline-none focus:border-blue-500 sm:w-40"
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
                className="w-full rounded-lg border border-slate-300 px-4 py-2 text-sm outline-none focus:border-blue-500 sm:w-40"
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>

              {/* CLEAR FILTERS */}
              <button
                type="button"
                onClick={clearFilters}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
              >
                Clear Filters
              </button>
            </div>
          </div>

          {/* LOADING, ERROR AND TABLE */}
          {loading ? (
            <p className="p-6 text-slate-500">
              Loading users...
            </p>
          ) : error ? (
            <p className="p-6 text-red-600">{error}</p>
          ) : filteredUsers.length === 0 ? (
            <p className="p-6 text-slate-500">
              No users found.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-4">User</th>
                    <th className="px-5 py-4">Phone</th>
                    <th className="px-5 py-4">Role</th>
                    <th className="px-5 py-4">Verification</th>
                    <th className="px-5 py-4">Action</th>
                    <th className="px-5 py-4">Joined</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredUsers.map((user) => (
                    <tr
                      key={user._id}
                      className="hover:bg-slate-50"
                    >
                      {/* USER */}
                      <td className="px-5 py-4">
                        <p className="font-medium text-slate-800">
                          {user.name}
                        </p>
                        <p className="text-xs text-slate-500">
                          {user.email}
                        </p>
                      </td>

                      {/* PHONE */}
                      <td className="px-5 py-4 text-slate-600">
                        {user.phone || "—"}
                      </td>

                      {/* EDITABLE ROLE */}
                      <td className="px-5 py-4">
                        <select
                          value={user.role}
                          disabled={user._id === currentUser?._id}
                          onChange={(e) =>
                            handleRoleChange(user._id, e.target.value)
                          }
                          className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-medium capitalize outline-none focus:border-blue-500"
                        >
                          <option value="customer">Customer</option>
                          <option value="agent">Agent</option>
                          <option value="admin">Admin</option>
                        </select>
                      </td>

                      {/* VERIFICATION */}
                      <td className="px-5 py-4">
                        <span
                          className={
                            user.isVerified
                              ? "text-green-600"
                              : "text-amber-600"
                          }
                        >
                          {user.isVerified
                            ? "Verified"
                            : "Unverified"}
                        </span>
                      </td>

                      {/* STATUS */}
                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-medium ${
                            user.isActive
                              ? "bg-green-100 text-green-700"
                              : "bg-red-100 text-red-700"
                          }`}
                        >
                          {user.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>
                      {/* ACCOUNT ACTION */}
<td className="px-5 py-4">
  <button
    type="button"
    onClick={() =>
      handleStatusChange(user._id, !user.isActive)
    }
    className={`rounded-lg px-3 py-2 text-xs font-medium ${
      user.isActive
        ? "bg-red-50 text-red-600 hover:bg-red-100"
        : "bg-green-50 text-green-600 hover:bg-green-100"
    }`}
  >
    {user.isActive ? "Deactivate" : "Activate"}
  </button>
</td>

                      {/* JOINED DATE */}
                      <td className="px-5 py-4 text-slate-500">
                        {new Date(
                          user.createdAt
                        ).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* PAGINATION */}
        {!loading && !error && pagination && (
          <div className="mt-4 flex flex-col items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white px-5 py-4 sm:flex-row">
            <p className="text-sm text-slate-500">
              Page {pagination.currentPage} of {pagination.totalPages}
              {" "}({pagination.totalUsers} users)
            </p>

            <div className="flex gap-2">
              <button
                type="button"
                disabled={currentPage <= 1}
                onClick={() =>
                  setCurrentPage((prev) => prev - 1)
                }
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Previous
              </button>

              <button
                type="button"
                disabled={
                  currentPage >= pagination.totalPages
                }
                onClick={() =>
                  setCurrentPage((prev) => prev + 1)
                }
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </MainLayout>
  );
}

export default UserManagement;
