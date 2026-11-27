import { useEffect, useState } from "react";
import MainLayout from "../../components/layout/MainLayout";
import { getDashboardSummary } from "../../features/dashboard/dashboardService";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";


function Dashboard() {
    const [summary, setSummary] = useState(null);
const [loading, setLoading] = useState(true);
const [error, setError] = useState("");

// FETCH DASHBOARD SUMMARY
useEffect(() => {
  const fetchDashboard = async () => {
    try {
      const response = await getDashboardSummary();

      if (response.success) {
        setSummary(response.summary);
      } else {
        setError(response.message || "Failed to load dashboard");
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to load dashboard",
      );
    } finally {
      setLoading(false);
    }
  };

  fetchDashboard();
}, []);

// TICKET STATUS CHART DATA
const statusChartData = [
  { name: "Open", value: summary?.statusCounts?.open || 0 },
  { name: "Pending", value: summary?.statusCounts?.pending || 0 },
  {
    name: "In Progress",
    value: summary?.statusCounts?.["in-progress"] || 0,
  },
  { name: "Resolved", value: summary?.statusCounts?.resolved || 0 },
  { name: "Closed", value: summary?.statusCounts?.closed || 0 },
  { name: "Reopened", value: summary?.statusCounts?.reopened || 0 },
];

// PRIORITY CHART DATA
const priorityChartData = [
  { name: "Low", tickets: summary?.priorityCounts?.low || 0 },
  { name: "Medium", tickets: summary?.priorityCounts?.medium || 0 },
  { name: "High", tickets: summary?.priorityCounts?.high || 0 },
  { name: "Urgent", tickets: summary?.priorityCounts?.urgent || 0 },
];

// CATEGORY CHART DATA
const categoryChartData = (summary?.categoryCounts || []).map((item) => ({
  name: item.category,
  tickets: item.count,
}));
  return (
    <MainLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Welcome to your BitMax support dashboard.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
  {/* TOTAL TICKETS */}
  <div className="rounded-xl bg-white p-6 shadow-sm">
    <p className="text-sm text-gray-500">Total Tickets</p>
    <h2 className="mt-2 text-3xl font-bold text-gray-800">
      {loading ? "..." : summary?.totalTickets ?? 0}
    </h2>
  </div>

  {/* OPEN TICKETS */}
  <div className="rounded-xl bg-white p-6 shadow-sm">
    <p className="text-sm text-gray-500">Open Tickets</p>
    <h2 className="mt-2 text-3xl font-bold text-blue-600">
      {loading ? "..." : summary?.statusCounts?.open ?? 0}
    </h2>
  </div>

  {/* PENDING TICKETS */}
  <div className="rounded-xl bg-white p-6 shadow-sm">
    <p className="text-sm text-gray-500">Pending Tickets</p>
    <h2 className="mt-2 text-3xl font-bold text-yellow-600">
      {loading ? "..." : summary?.statusCounts?.pending ?? 0}
    </h2>
  </div>

  {/* RESOLVED TICKETS */}
  <div className="rounded-xl bg-white p-6 shadow-sm">
    <p className="text-sm text-gray-500">Resolved Tickets</p>
    <h2 className="mt-2 text-3xl font-bold text-green-600">
      {loading ? "..." : summary?.statusCounts?.resolved ?? 0}
    </h2>
  </div>
</div>
{/* DASHBOARD ANALYTICS */}
<div className="grid grid-cols-1 gap-6 lg:grid-cols-2">

  {/* TICKET STATUS CHART */}
  <div className="rounded-xl bg-white p-6 shadow-sm">
    <h2 className="mb-5 text-lg font-semibold text-gray-800">
      Ticket Status Distribution
    </h2>

    <ResponsiveContainer width="100%" height={280}>
      <PieChart>
        <Pie
          data={statusChartData}
          dataKey="value"
          nameKey="name"
          cx="50%"
          cy="50%"
          outerRadius={90}
          label
        >
          {statusChartData.map((entry, index) => (
            <Cell
              key={entry.name}
              fill={[
                "#3B82F6",
                "#EAB308",
                "#8B5CF6",
                "#22C55E",
                "#EF4444",
                "#F97316",
              ][index]}
            />
          ))}
        </Pie>
        <Tooltip />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  </div>

  {/* PRIORITY CHART */}
  <div className="rounded-xl bg-white p-6 shadow-sm">
    <h2 className="mb-5 text-lg font-semibold text-gray-800">
      Ticket Priority Distribution
    </h2>

    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={priorityChartData}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="name" />
        <YAxis allowDecimals={false} />
        <Tooltip />
        <Legend />
        <Bar
          dataKey="tickets"
          name="Tickets"
          fill="#3B82F6"
          radius={[6, 6, 0, 0]}
        />
      </BarChart>
    </ResponsiveContainer>
  </div>

  {/* CATEGORY CHART */}
  <div className="rounded-xl bg-white p-6 shadow-sm lg:col-span-2">
    <h2 className="mb-5 text-lg font-semibold text-gray-800">
      Category-wise Ticket Distribution
    </h2>

    {categoryChartData.length > 0 ? (
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={categoryChartData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" />
          <YAxis allowDecimals={false} />
          <Tooltip />
          <Legend />
          <Bar
            dataKey="tickets"
            name="Tickets"
            fill="#8B5CF6"
            radius={[6, 6, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    ) : (
      <p className="py-8 text-center text-gray-500">
        No category data available.
      </p>
    )}
  </div>

</div>

        {/* RECENT ACTIVITY */}
<div className="rounded-xl bg-white p-6 shadow-sm">
  <h2 className="mb-5 text-lg font-semibold text-gray-800">
    Recent Activity
  </h2>

  {loading ? (
    <p className="text-sm text-gray-500">
      Loading recent activities...
    </p>
  ) : error ? (
    <p className="text-sm text-red-500">{error}</p>
  ) : summary?.recentActivities?.length > 0 ? (
    <div className="space-y-4">
      {summary.recentActivities.map((activity) => (
        <div
          key={activity._id}
          className="flex flex-col gap-2 border-b border-gray-100 pb-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div>
            <p className="font-medium capitalize text-gray-800">
              {activity.action?.replace(/_/g, " ")}
            </p>

            <p className="mt-1 text-sm text-gray-500">
              {activity.actorId?.name ||
                activity.actorId?.email ||
                "System"}
            </p>

            <p className="mt-1 text-xs text-gray-400">
              Ticket: {activity.ticketId?.ticketNumber || "N/A"}
            </p>
          </div>

          <p className="text-xs text-gray-400">
            {activity.createdAt
              ? new Date(activity.createdAt).toLocaleString()
              : "Date unavailable"}
          </p>
        </div>
      ))}
    </div>
  ) : (
    <p className="text-sm text-gray-500">
      No recent activity available.
    </p>
  )}
</div>
      </div>
    </MainLayout>
  );
}

export default Dashboard;