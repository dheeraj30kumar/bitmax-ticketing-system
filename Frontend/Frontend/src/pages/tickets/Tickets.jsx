import { useEffect, useState } from "react";
import MainLayout from "../../components/layout/MainLayout";
import { Link } from "react-router-dom";
import { getTickets } from "../../features/tickets/ticketService";

function Tickets() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  // SEARCH AND FILTER STATES
const [searchTerm, setSearchTerm] = useState("");
const [statusFilter, setStatusFilter] = useState("all");
const [priorityFilter, setPriorityFilter] = useState("all");
const [categoryFilter, setCategoryFilter] = useState("all");

  useEffect(() => {
    const fetchTickets = async () => {
      try {
        const response = await getTickets();

        if (response.success) {
          setTickets(response.tickets || []);
        } else {
          setError(response.message || "Failed to load tickets");
        }
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load tickets");
      } finally {
        setLoading(false);
      }
    };

    fetchTickets();
  }, []);

  // FILTER TICKETS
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
  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Tickets</h1>
            <p className="mt-1 text-sm text-gray-500">
              Manage and track all support tickets.
            </p>
          </div>

          <Link
            to="/tickets/create"
            className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
          >
            + Create Ticket
          </Link>
        </div>

        <div className="rounded-xl bg-white p-6 shadow-sm">
            {/* SEARCH TICKETS */}
<div className="mb-6">
  <input
    type="text"
    placeholder="Search by ticket number or subject..."
    value={searchTerm}
    onChange={(e) => setSearchTerm(e.target.value)}
    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
  />
</div>
{/* TICKET FILTERS */}
<div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
    {/* CLEAR FILTERS */}
<div className="mb-5 flex items-center justify-between">
  <p className="text-sm text-gray-500">
    Showing {filteredTickets.length} of {tickets.length} tickets
  </p>

  <button
    type="button"
    onClick={() => {
      setSearchTerm("");
      setStatusFilter("all");
      setPriorityFilter("all");
      setCategoryFilter("all");
    }}
    className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
  >
    Clear Filters
  </button>
</div>
  {/* STATUS FILTER */}
  <select
    value={statusFilter}
    onChange={(e) => setStatusFilter(e.target.value)}
    className="rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-blue-500"
  >
    <option value="all">All Statuses</option>
    <option value="open">Open</option>
    <option value="in-progress">In Progress</option>
    <option value="resolved">Resolved</option>
    <option value="closed">Closed</option>
  </select>

  {/* PRIORITY FILTER */}
  <select
    value={priorityFilter}
    onChange={(e) => setPriorityFilter(e.target.value)}
    className="rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-blue-500"
  >
    <option value="all">All Priorities</option>
    <option value="low">Low</option>
    <option value="medium">Medium</option>
    <option value="high">High</option>
    <option value="urgent">Urgent</option>
  </select>

  {/* CATEGORY FILTER */}
  <select
    value={categoryFilter}
    onChange={(e) => setCategoryFilter(e.target.value)}
    className="rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-blue-500"
  >
    <option value="all">All Categories</option>

    {[...new Map(
      tickets
        .filter((ticket) => ticket.category?._id)
        .map((ticket) => [
          ticket.category._id,
          ticket.category,
        ])
    ).values()].map((category) => (
      <option key={category._id} value={category._id}>
        {category.name}
      </option>
    ))}
  </select>
</div>
          {loading ? (
            <p className="text-center text-gray-500">Loading tickets...</p>
          ) : error ? (
            <p className="text-center text-red-500">{error}</p>
          ) : tickets.length === 0 ? (
            <p className="text-center text-gray-500">
              No tickets to display yet.
            </p>
          ) : (
            <div className="space-y-4">
              {filteredTickets.length === 0 ? (
  <p className="py-6 text-center text-gray-500">
    No tickets match your search or selected filters.
  </p>
) : (
  filteredTickets.map((ticket) => (
                <div
                  key={ticket._id}
                  className="rounded-lg border border-gray-200 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="font-semibold text-gray-800">
                      {ticket.subject}
                    </h2>

                    <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-700">
                      {ticket.status}
                    </span>
                  </div>

                  <p className="mt-2 text-sm text-gray-600">
                    {ticket.description}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-4 text-xs text-gray-500">
                    <span>Ticket: {ticket.ticketNumber}</span>
                    <span>Priority: {ticket.priority}</span>
                    <span>Category: {ticket.category?.name || "N/A"}</span>
                    <Link
                      to={`/tickets/${ticket._id}`}
                      className="font-medium text-blue-600 hover:underline"
                    >
                      View Details →
                      
                    </Link>
                  </div>
                </div>
                            ))
            )}
            </div>
          )}
        </div>
      </div>
    </MainLayout>
  );
}

export default Tickets;
