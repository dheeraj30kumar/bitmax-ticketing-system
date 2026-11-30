
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
  ArrowLeft,
  Ticket,
  FileText,
  Tag,
  Flag,
  Loader2,
  AlertCircle,
} from "lucide-react";

import MainLayout from "../../components/layout/MainLayout";
import { getCategories } from "../../features/categories/categoryService";
import { createTicket } from "../../features/tickets/ticketService";

function CreateTicket() {
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [categoryError, setCategoryError] = useState("");
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    subject: "",
    description: "",
    category: "",
    priority: "medium",
  });

  // FETCH CATEGORIES
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await getCategories();

        if (response.success) {
          setCategories(
            response.categories.filter(
              (category) => category.isActive !== false
            )
          );
        }
      } catch (error) {
        setCategoryError(
          error.response?.data?.message || "Failed to load categories"
        );
      } finally {
        setLoadingCategories(false);
      }
    };

    fetchCategories();
  }, []);

  // HANDLE INPUT CHANGE
  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  // CREATE TICKET
  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);

    try {
      const response = await createTicket(formData);

      if (response.success) {
        toast.success(
          response.message || "Ticket created successfully!"
        );

        setFormData({
          subject: "",
          description: "",
          category: "",
          priority: "medium",
        });

        navigate("/tickets");
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to create ticket. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full min-w-0 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-50 disabled:cursor-not-allowed disabled:bg-slate-50";

  return (
    <MainLayout>
      <div className="mx-auto w-full min-w-0 max-w-3xl space-y-5 sm:space-y-6">

        {/* PAGE HEADER */}
        <div className="min-w-0">
          <Link
            to="/tickets"
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-blue-600"
          >
            <ArrowLeft size={16} />
            Back to Tickets
          </Link>

          <div className="mt-4 flex items-start gap-3 sm:gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 sm:h-12 sm:w-12">
              <Ticket size={23} />
            </div>

            <div className="min-w-0">
              <h1 className="break-words text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                Create New Ticket
              </h1>

              <p className="mt-1 text-sm leading-6 text-slate-500">
                Enter the details below to create a support ticket.
              </p>
            </div>
          </div>
        </div>

        {/* FORM CARD */}
        <form
          onSubmit={handleSubmit}
          className="min-w-0 space-y-6 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:p-6 lg:p-8"
        >
          {/* FORM INTRODUCTION */}
          <div className="border-b border-slate-100 pb-5">
            <h2 className="text-base font-semibold text-slate-800">
              Ticket Information
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Fields marked with * are required.
            </p>
          </div>

          {/* SUBJECT */}
          <div className="min-w-0">
            <label
              htmlFor="subject"
              className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700"
            >
              <FileText size={16} className="text-slate-400" />
              Subject <span className="text-red-500">*</span>
            </label>

            <input
              id="subject"
              type="text"
              name="subject"
              value={formData.subject}
              onChange={handleChange}
              placeholder="Enter ticket subject"
              maxLength={200}
              required
              className={inputClass}
            />

            <p className="mt-1.5 text-right text-xs text-slate-400">
              {formData.subject.length}/200 characters
            </p>
          </div>

          {/* DESCRIPTION */}
          <div className="min-w-0">
            <label
              htmlFor="description"
              className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700"
            >
              <FileText size={16} className="text-slate-400" />
              Description <span className="text-red-500">*</span>
            </label>

            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={5}
              maxLength={5000}
              placeholder="Describe your issue in detail..."
              required
              className={`${inputClass} min-h-32 resize-y leading-6`}
            />

            <p className="mt-1.5 text-right text-xs text-slate-400">
              {formData.description.length}/5000 characters
            </p>
          </div>

          {/* CATEGORY */}
          <div className="min-w-0">
            <label
              htmlFor="category"
              className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700"
            >
              <Tag size={16} className="text-slate-400" />
              Category <span className="text-red-500">*</span>
            </label>

            <select
              id="category"
              name="category"
              value={formData.category}
              onChange={handleChange}
              required
              disabled={loadingCategories || categories.length === 0}
              className={inputClass}
            >
              <option value="" disabled>
                {loadingCategories
                  ? "Loading categories..."
                  : "Select a category"}
              </option>

              {categories.map((category) => (
                <option key={category._id} value={category._id}>
                  {category.name}
                </option>
              ))}
            </select>

            {categoryError && (
              <p className="mt-2 flex items-start gap-2 text-sm text-red-500">
                <AlertCircle size={16} className="mt-0.5 shrink-0" />
                {categoryError}
              </p>
            )}

            {!loadingCategories &&
              !categoryError &&
              categories.length === 0 && (
                <p className="mt-2 text-sm text-slate-500">
                  No active categories available. Please contact an
                  administrator.
                </p>
              )}
          </div>

          {/* PRIORITY */}
          <div className="min-w-0">
            <label
              htmlFor="priority"
              className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700"
            >
              <Flag size={16} className="text-slate-400" />
              Priority
            </label>

            <select
              id="priority"
              name="priority"
              value={formData.priority}
              onChange={handleChange}
              className={inputClass}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </select>

            <p className="mt-1.5 text-xs text-slate-400">
              Choose the urgency level for your support request.
            </p>
          </div>

          {/* ACTIONS */}
          <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
            <Link
              to="/tickets"
              className="inline-flex w-full items-center justify-center rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 sm:w-auto"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={
                loading ||
                loadingCategories ||
                categories.length === 0
              }
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
            >
              {loading ? (
                <>
                  <Loader2 size={17} className="animate-spin" />
                  Creating Ticket...
                </>
              ) : (
                <>
                  <Ticket size={17} />
                  Create Ticket
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </MainLayout>
  );
}

export default CreateTicket;
