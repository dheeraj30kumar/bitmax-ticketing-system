
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  Plus,
  Filter,
  RotateCcw,
  Ticket,
  Eye,
  RefreshCw,
} from "lucide-react";

import MainLayout from "../../components/layout/MainLayout";
import { getTickets } from "../../features/tickets/ticketService";

const statusStyles = {
  open: "bg-blue-50 text-blue-700 ring-blue-200",
  pending: "bg-amber-50 text-amber-700 ring-amber-200",
  "in-progress": "bg-violet-50 text-violet-700 ring-violet-200",
  resolved: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  closed: "bg-gray-100 text-gray-600 ring-gray-200",
  reopened: "bg-orange-50 text-orange-700 ring-orange-200",
};

const priorityStyles = {
  low: "bg-slate-100 text-slate-600",
  medium: "bg-blue-50 text-blue-700",
  high: "bg-orange-50 text-orange-700",
  urgent: "bg-red-50 text-red-700",
};

const formatLabel = (value = "") =>
  value
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");

function Tickets() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");

  const fetchTickets = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getTickets();

      if (response.success) {
        setTickets(response.tickets || []);
      } else {
        setError(response.message || "Failed to load tickets");
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to load tickets"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  const clearFilters = () => {
    setSearchTerm("");
    setStatusFilter("all");
    setPriorityFilter("all");
    setCategoryFilter("all");
  };

  const filteredTickets = tickets.filter((ticket) => {
    const search = searchTerm.toLowerCase();

    const matchesSearch =
      ticket.subject?.toLowerCase().includes(search) ||
      ticket.ticketNumber?.toLowerCase().includes(search);

    const matchesStatus =
      statusFilter === "all" || ticket.status === statusFilter;

    const matchesPriority =
      priorityFilter === "all" || ticket.priority === priorityFilter;

    const matchesCategory =
      categoryFilter === "all" ||
      ticket.category?._id === categoryFilter;

    return (
      matchesSearch &&
      matchesStatus &&
      matchesPriority &&
      matchesCategory
    );
  });

  const categories = [
    ...new Map(
      tickets
        .filter((ticket) => ticket.category?._id)
        .map((ticket) => [
          ticket.category._id,
          ticket.category,
        ])
    ).values(),
  ];

  const activeFilters =
    searchTerm ||
    statusFilter !== "all" ||
    priorityFilter !== "all" ||
    categoryFilter !== "all";

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* PAGE HEADER */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2 text-sm text-gray-400">
              <span>Workspace</span>
              <span>/</span>
              <span className="text-blue-600">Tickets</span>
            </div>

            <h1 className="mt-2 text-2xl font-bold tracking-tight text-gray-900">
              Support Tickets
            </h1>

            <p className="mt-1 text-sm text-gray-500">
              Manage, monitor, and track all support requests.
            </p>
          </div>

          <Link
            to="/tickets/create"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 hover:shadow-md"
          >
            <Plus size={18} />
            Create Ticket
          </Link>
        </div>

        {/* SUMMARY CARDS */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-gray-500">
                Total Tickets
              </p>
              <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600">
                <Ticket size={20} />
              </div>
            </div>
            <h2 className="mt-3 text-3xl font-bold text-gray-900">
              {tickets.length}
            </h2>
            <p className="mt-1 text-xs text-gray-400">
              All support requests
            </p>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-gray-500">
                Open Tickets
              </p>
              <div className="rounded-xl bg-amber-50 p-2.5 text-amber-600">
                <Filter size={20} />
              </div>
            </div>
            <h2 className="mt-3 text-3xl font-bold text-gray-900">
              {tickets.filter((ticket) =>
                ["open", "pending", "reopened"].includes(ticket.status)
              ).length}
            </h2>
            <p className="mt-1 text-xs text-gray-400">
              Awaiting further action
            </p>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-gray-500">
                Resolved Tickets
              </p>
              <div className="rounded-xl bg-emerald-50 p-2.5 text-emerald-600">
                <Eye size={20} />
              </div>
            </div>
            <h2 className="mt-3 text-3xl font-bold text-gray-900">
              {tickets.filter((ticket) => ticket.status === "resolved").length}
            </h2>
            <p className="mt-1 text-xs text-gray-400">
              Successfully resolved
            </p>
          </div>
        </div>

        {/* FILTER SECTION */}
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-semibold text-gray-900">
                All Tickets
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Search and filter your support requests.
              </p>
            </div>

            <button
              type="button"
              onClick={fetchTickets}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
            >
              <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
              Refresh
            </button>
          </div>

          {/* SEARCH */}
          <div className="relative mb-4">
            <Search
              size={19}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              placeholder="Search by ticket number or subject..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-50"
            />
          </div>

          {/* FILTERS */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-50"
            >
              <option value="all">All Statuses</option>
              <option value="open">Open</option>
              <option value="pending">Pending</option>
              <option value="in-progress">In Progress</option>
              <option value="resolved">Resolved</option>
              <option value="closed">Closed</option>
              <option value="reopened">Reopened</option>
            </select>

            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-50"
            >
              <option value="all">All Priorities</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </select>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-50"
            >
              <option value="all">All Categories</option>
              {categories.map((category) => (
                <option key={category._id} value={category._id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          {/* RESULTS COUNT */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-4">
            <p className="text-sm text-gray-500">
              Showing{" "}
              <span className="font-semibold text-gray-900">
                {filteredTickets.length}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-gray-900">
                {tickets.length}
              </span>{" "}
              tickets
            </p>

            {activeFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-2 text-sm font-medium text-blue-600 transition hover:text-blue-800"
              >
                <RotateCcw size={15} />
                Clear Filters
              </button>
            )}
          </div>
        </div>

        {/* TICKET LIST */}
        <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
          {loading ? (
            <div className="flex flex-col items-center justify-center gap-3 py-16">
              <RefreshCw size={26} className="animate-spin text-blue-600" />
              <p className="text-sm text-gray-500">Loading tickets...</p>
            </div>
          ) : error ? (
            <div className="py-14 text-center">
              <p className="text-sm font-medium text-red-600">{error}</p>
              <button
                onClick={fetchTickets}
                className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
              >
                Try Again
              </button>
            </div>
          ) : tickets.length === 0 ? (
            <div className="py-16 text-center">
              <Ticket size={38} className="mx-auto text-gray-300" />
              <h3 className="mt-3 font-semibold text-gray-800">
                No tickets yet
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                Create your first support ticket to get started.
              </p>
              <Link
                to="/tickets/create"
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
              >
                <Plus size={16} />
                Create Ticket
              </Link>
            </div>
          ) : filteredTickets.length === 0 ? (
            <div className="py-14 text-center">
              <Search size={32} className="mx-auto text-gray-300" />
              <h3 className="mt-3 font-semibold text-gray-800">
                No matching tickets
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                Try changing your search or filters.
              </p>
              <button
                onClick={clearFilters}
                className="mt-4 text-sm font-semibold text-blue-600 hover:text-blue-800"
              >
                Clear all filters
              </button>
            </div>
          ) : (
            <>
              {/* DESKTOP TABLE */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full text-left">
                  <thead className="bg-gray-50">
                    <tr className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                      <th className="px-6 py-4">Ticket</th>
                      <th className="px-6 py-4">Category</th>
                      <th className="px-6 py-4">Priority</th>
                      <th className="px-6 py-4">Status</th>
                      <th className="px-6 py-4 text-right">Action</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-100">
                    {filteredTickets.map((ticket) => (
                      <tr
                        key={ticket._id}
                        className="transition hover:bg-gray-50/80"
                      >
                        <td className="max-w-sm px-6 py-5">
                          <p className="text-xs font-semibold text-blue-600">
                            {ticket.ticketNumber}
                          </p>
                          <p className="mt-1 truncate font-semibold text-gray-900">
                            {ticket.subject}
                          </p>
                          <p className="mt-1 line-clamp-1 text-xs text-gray-500">
                            {ticket.description}
                          </p>
                        </td>

                        <td className="px-6 py-5 text-sm text-gray-600">
                          {ticket.category?.name || "N/A"}
                        </td>

                        <td className="px-6 py-5">
                          <span
                            className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                              priorityStyles[ticket.priority] ||
                              "bg-gray-100 text-gray-600"
                            }`}
                          >
                            {formatLabel(ticket.priority || "N/A")}
                          </span>
                        </td>

                        <td className="px-6 py-5">
                          <span
                            className={`rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ring-inset ${
                              statusStyles[ticket.status] ||
                              "bg-gray-100 text-gray-600 ring-gray-200"
                            }`}
                          >
                            {formatLabel(ticket.status || "N/A")}
                          </span>
                        </td>

                        <td className="px-6 py-5 text-right">
                          <Link
                            to={`/tickets/${ticket._id}`}
                            className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-700 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
                          >
                            <Eye size={15} />
                            View Details
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* MOBILE CARDS */}
              <div className="space-y-3 p-4 md:hidden">
                {filteredTickets.map((ticket) => (
                  <div
                    key={ticket._id}
                    className="rounded-xl border border-gray-200 p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-blue-600">
                          {ticket.ticketNumber}
                        </p>
                        <h3 className="mt-1 font-semibold text-gray-900">
                          {ticket.subject}
                        </h3>
                      </div>

                      <span
                        className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${
                          priorityStyles[ticket.priority] ||
                          "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {formatLabel(ticket.priority || "N/A")}
                      </span>
                    </div>

                    <p className="mt-2 line-clamp-2 text-sm text-gray-500">
                      {ticket.description}
                    </p>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${
                          statusStyles[ticket.status] ||
                          "bg-gray-100 text-gray-600 ring-gray-200"
                        }`}
                      >
                        {formatLabel(ticket.status || "N/A")}
                      </span>

                      <Link
                        to={`/tickets/${ticket._id}`}
                        className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-800"
                      >
                        View Details
                        <Eye size={15} />
                      </Link>
                    </div>

                    <p className="mt-3 border-t border-gray-100 pt-3 text-xs text-gray-500">
                      Category: {ticket.category?.name || "N/A"}
                    </p>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </MainLayout>
  );
}

export default Tickets;
