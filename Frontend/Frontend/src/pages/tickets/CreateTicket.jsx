
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";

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
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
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

  return (
    <MainLayout>
      <div className="mx-auto max-w-3xl space-y-6">
        <div>
          <Link
            to="/tickets"
            className="text-sm text-blue-600 hover:underline"
          >
            ← Back to Tickets
          </Link>

          <h1 className="mt-3 text-2xl font-bold text-gray-800">
            Create New Ticket
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Enter the details to create a support ticket.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-xl bg-white p-6 shadow-sm"
        >
          {/* SUBJECT */}
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Subject *
            </label>

            <input
              type="text"
              name="subject"
              value={formData.subject}
              onChange={handleChange}
              placeholder="Enter ticket subject"
              maxLength={200}
              required
              className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
            />
          </div>

          {/* DESCRIPTION */}
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Description *
            </label>

            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows="5"
              maxLength={5000}
              placeholder="Describe your issue..."
              required
              className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
            />
          </div>

          {/* CATEGORY */}
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Category *
            </label>

            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              required
              disabled={loadingCategories || categories.length === 0}
              className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500 disabled:bg-gray-100"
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
              <p className="mt-2 text-sm text-red-500">
                {categoryError}
              </p>
            )}

            {!loadingCategories &&
              !categoryError &&
              categories.length === 0 && (
                <p className="mt-2 text-sm text-gray-500">
                  No active categories available.
                </p>
              )}
          </div>

          {/* PRIORITY */}
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Priority
            </label>

            <select
              name="priority"
              value={formData.priority}
              onChange={handleChange}
              className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </select>
          </div>

          {/* ACTIONS */}
          <div className="flex justify-end gap-3">
            <Link
              to="/tickets"
              className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={loading || loadingCategories || categories.length === 0}
              className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Creating Ticket..." : "Create Ticket"}
            </button>
          </div>
        </form>
      </div>
    </MainLayout>
  );
}

export default CreateTicket;
