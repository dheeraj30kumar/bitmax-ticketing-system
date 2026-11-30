
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import {
  Plus,
  Pencil,
  Trash2,
  X,
  Tags,
  RefreshCw,
  Search,
  CheckCircle2,
  XCircle,
  FolderOpen,
  FolderCheck,
  FolderX,
} from "lucide-react";

import MainLayout from "../../components/layout/MainLayout";
import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from "../../features/categories/categoryService";

function SummaryCard({ title, count, description, icon: Icon, color }) {
  const colors = {
    blue: "bg-blue-50 text-blue-600",
    green: "bg-green-50 text-green-600",
    red: "bg-red-50 text-red-600",
  };

  return (
    <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <h2 className="mt-2 text-2xl font-bold text-slate-800">
            {count}
          </h2>
        </div>
        <div className={`shrink-0 rounded-xl p-3 ${colors[color]}`}>
          <Icon size={21} />
        </div>
      </div>
      <p className="mt-3 text-xs text-slate-400">{description}</p>
    </div>
  );
}

function CategoryManagement() {
  const user = useSelector((state) => state.auth.user);
  const isAdmin = user?.role === "admin";

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [updatingCategory, setUpdatingCategory] = useState(null);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const fetchCategories = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getCategories();
      setCategories(response.categories || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load categories");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const resetForm = () => {
    setName("");
    setDescription("");
    setEditingCategory(null);
    setShowForm(false);
  };

  const handleEdit = (category) => {
    setEditingCategory(category);
    setName(category.name || "");
    setDescription(category.description || "");
    setShowForm(true);
    setError("");
    setSuccess("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!name.trim()) {
      setError("Category name is required");
      return;
    }

    try {
      setSubmitting(true);
      setError("");
      setSuccess("");

      const categoryData = {
        name: name.trim(),
        description: description.trim(),
      };

      if (editingCategory) {
        await updateCategory(editingCategory._id, categoryData);
        setSuccess("Category updated successfully");
      } else {
        await createCategory(categoryData);
        setSuccess("Category created successfully");
      }

      resetForm();
      await fetchCategories();
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeactivate = async (category) => {
    const confirmed = window.confirm(
      `Are you sure you want to deactivate "${category.name}"?`
    );

    if (!confirmed) return;

    try {
      setUpdatingCategory(category._id);
      setError("");
      setSuccess("");

      await deleteCategory(category._id);

      setSuccess("Category deactivated successfully");
      await fetchCategories();
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to deactivate category"
      );
    } finally {
      setUpdatingCategory(null);
    }
  };

  const filteredCategories = categories.filter((category) => {
    const searchTerm = search.toLowerCase();

    const matchesSearch =
      category.name?.toLowerCase().includes(searchTerm) ||
      category.description?.toLowerCase().includes(searchTerm);

    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "active" && category.isActive) ||
      (statusFilter === "inactive" && !category.isActive);

    return matchesSearch && matchesStatus;
  });

  const activeCount = categories.filter(
    (category) => category.isActive
  ).length;

  const inactiveCount = categories.length - activeCount;

  const inputClass =
    "w-full min-w-0 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-700 outline-none transition focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-100";

  return (
    <MainLayout>
      <div className="mx-auto w-full min-w-0 max-w-[1600px] space-y-5 sm:space-y-6">

        {/* PAGE HEADER */}
        <div className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 sm:text-sm">
              <Tags size={15} />
              <span>Administration</span>
              <span>/</span>
              <span className="text-blue-600">Categories</span>
            </div>

            <h1 className="mt-2 text-xl font-bold tracking-tight text-slate-800 sm:text-2xl">
              Category Management
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Organize and manage ticket categories.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:flex sm:shrink-0">
            <button
              type="button"
              onClick={fetchCategories}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-50 sm:px-4"
            >
              <RefreshCw
                size={16}
                className={loading ? "animate-spin" : ""}
              />
              Refresh
            </button>

            {isAdmin && (
              <button
                type="button"
                onClick={() => {
                  if (showForm) {
                    resetForm();
                  } else {
                    resetForm();
                    setShowForm(true);
                    setError("");
                    setSuccess("");
                  }
                }}
                className={`inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold shadow-sm transition sm:px-4 ${
                  showForm
                    ? "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                    : "bg-blue-600 text-white hover:bg-blue-700"
                }`}
              >
                {showForm ? <X size={17} /> : <Plus size={17} />}
                {showForm ? "Close Form" : "Add Category"}
              </button>
            )}
          </div>
        </div>

        {/* MESSAGES */}
        {error && (
          <div className="flex min-w-0 items-start gap-2 break-words rounded-xl border border-red-200 bg-red-50 px-3 py-3 text-sm text-red-700 sm:px-4">
            <XCircle size={17} className="mt-0.5 shrink-0" />
            <span className="min-w-0">{error}</span>
          </div>
        )}

        {success && (
          <div className="flex min-w-0 items-start gap-2 break-words rounded-xl border border-green-200 bg-green-50 px-3 py-3 text-sm text-green-700 sm:px-4">
            <CheckCircle2 size={17} className="mt-0.5 shrink-0" />
            <span className="min-w-0">{success}</span>
          </div>
        )}

        {/* SUMMARY CARDS */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3 sm:gap-4">
          <SummaryCard
            title="Total Categories"
            count={categories.length}
            description="All registered categories"
            icon={FolderOpen}
            color="blue"
          />
          <SummaryCard
            title="Active Categories"
            count={activeCount}
            description="Currently available for tickets"
            icon={FolderCheck}
            color="green"
          />
          <SummaryCard
            title="Inactive Categories"
            count={inactiveCount}
            description="Deactivated categories"
            icon={FolderX}
            color="red"
          />
        </div>

        {/* CATEGORY FORM */}
        {showForm && isAdmin && (
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-4 py-4 sm:px-5">
              <div className="min-w-0">
                <h2 className="text-base font-semibold text-slate-800">
                  {editingCategory ? "Edit Category" : "Create Category"}
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  {editingCategory
                    ? "Update the category information."
                    : "Add a new category for ticket classification."}
                </p>
              </div>

              <button
                type="button"
                onClick={resetForm}
                className="shrink-0 rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                aria-label="Close form"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 p-4 sm:p-5">
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                <div className="min-w-0">
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Category Name
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    maxLength={100}
                    minLength={2}
                    placeholder="Enter category name"
                    required
                    className={inputClass}
                  />
                </div>

                <div className="min-w-0">
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Description
                  </label>
                  <input
                    type="text"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    maxLength={500}
                    placeholder="Enter category description"
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end sm:gap-3">
                <button
                  type="button"
                  onClick={resetForm}
                  disabled={submitting}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting && (
                    <RefreshCw size={15} className="animate-spin" />
                  )}
                  {editingCategory ? "Update Category" : "Create Category"}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* SEARCH AND FILTERS */}
        <div className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:grid-cols-2 sm:p-4 lg:grid-cols-[minmax(0,1fr)_180px_auto]">
          <div className="relative min-w-0 sm:col-span-2 lg:col-span-1">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search categories..."
              className={`${inputClass} pl-10`}
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className={inputClass}
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>

          <button
            type="button"
            onClick={() => {
              setSearch("");
              setStatusFilter("all");
            }}
            className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
          >
            Clear Filters
          </button>
        </div>

        {/* CATEGORY LIST */}
        <div className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-2 border-b border-slate-200 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <div>
              <h2 className="text-base font-semibold text-slate-800">
                All Categories
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Manage your ticket classification categories.
              </p>
            </div>

            <span className="text-sm font-medium text-slate-500">
              {filteredCategories.length} results
            </span>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center gap-3 py-16">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />
              <p className="text-sm text-slate-500">
                Loading categories...
              </p>
            </div>
          ) : filteredCategories.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
              <div className="rounded-full bg-slate-100 p-4 text-slate-400">
                <Tags size={28} />
              </div>
              <h3 className="mt-4 font-semibold text-slate-700">
                No categories found
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Try changing your search or status filter.
              </p>
            </div>
          ) : (
            <>
              {/* MOBILE CATEGORY CARDS */}
              <div className="divide-y divide-slate-100 md:hidden">
                {filteredCategories.map((category) => (
                  <div key={category._id} className="space-y-3 p-4">
                    <div className="flex min-w-0 items-start gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                        <Tags size={18} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <h3 className="break-words text-sm font-semibold text-slate-800">
                          {category.name}
                        </h3>
                        <p className="mt-1 break-words text-xs leading-5 text-slate-500">
                          {category.description || "No description"}
                        </p>
                      </div>

                      <span
                        className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                          category.isActive
                            ? "bg-green-50 text-green-700"
                            : "bg-red-50 text-red-700"
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            category.isActive ? "bg-green-500" : "bg-red-500"
                          }`}
                        />
                        {category.isActive ? "Active" : "Inactive"}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                      <span className="text-xs text-slate-400">
                        Created:{" "}
                        {category.createdAt
                          ? new Date(category.createdAt).toLocaleDateString()
                          : "—"}
                      </span>

                      {isAdmin && (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleEdit(category)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-blue-100 px-3 py-2 text-xs font-medium text-blue-600 transition hover:bg-blue-50"
                          >
                            <Pencil size={14} />
                            Edit
                          </button>

                          {category.isActive && (
                            <button
                              type="button"
                              onClick={() => handleDeactivate(category)}
                              disabled={updatingCategory === category._id}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-red-100 px-3 py-2 text-xs font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                            >
                              {updatingCategory === category._id ? (
                                <RefreshCw size={14} className="animate-spin" />
                              ) : (
                                <Trash2 size={14} />
                              )}
                              Deactivate
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* TABLET AND DESKTOP TABLE */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full min-w-[750px] text-left text-sm">
                  <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="px-5 py-4">Category</th>
                      <th className="px-5 py-4">Description</th>
                      <th className="px-5 py-4">Status</th>
                      <th className="px-5 py-4">Created</th>
                      {isAdmin && (
                        <th className="px-5 py-4 text-right">Actions</th>
                      )}
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {filteredCategories.map((category) => (
                      <tr
                        key={category._id}
                        className="transition hover:bg-slate-50/80"
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                              <Tags size={17} />
                            </div>
                            <span className="font-semibold text-slate-800">
                              {category.name}
                            </span>
                          </div>
                        </td>

                        <td className="max-w-xs px-5 py-4">
                          <p
                            className="truncate text-slate-500"
                            title={category.description || "No description"}
                          >
                            {category.description || "No description"}
                          </p>
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                              category.isActive
                                ? "bg-green-50 text-green-700"
                                : "bg-red-50 text-red-700"
                            }`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                category.isActive
                                  ? "bg-green-500"
                                  : "bg-red-500"
                              }`}
                            />
                            {category.isActive ? "Active" : "Inactive"}
                          </span>
                        </td>

                        <td className="whitespace-nowrap px-5 py-4 text-slate-500">
                          {category.createdAt
                            ? new Date(category.createdAt).toLocaleDateString()
                            : "—"}
                        </td>

                        {isAdmin && (
                          <td className="px-5 py-4">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleEdit(category)}
                                title="Edit category"
                                aria-label={`Edit ${category.name}`}
                                className="rounded-lg p-2 text-blue-600 transition hover:bg-blue-50"
                              >
                                <Pencil size={16} />
                              </button>

                              {category.isActive && (
                                <button
                                  type="button"
                                  onClick={() => handleDeactivate(category)}
                                  disabled={updatingCategory === category._id}
                                  title="Deactivate category"
                                  aria-label={`Deactivate ${category.name}`}
                                  className="rounded-lg p-2 text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                  {updatingCategory === category._id ? (
                                    <RefreshCw
                                      size={16}
                                      className="animate-spin"
                                    />
                                  ) : (
                                    <Trash2 size={16} />
                                  )}
                                </button>
                              )}
                            </div>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {!loading && filteredCategories.length > 0 && (
            <div className="border-t border-slate-200 px-4 py-3 sm:px-5">
              <p className="text-xs text-slate-500">
                Showing{" "}
                <span className="font-semibold text-slate-700">
                  {filteredCategories.length}
                </span>{" "}
                of{" "}
                <span className="font-semibold text-slate-700">
                  {categories.length}
                </span>{" "}
                categories
              </p>
            </div>
          )}
        </div>
      </div>
    </MainLayout>
  );
}

export default CategoryManagement;
