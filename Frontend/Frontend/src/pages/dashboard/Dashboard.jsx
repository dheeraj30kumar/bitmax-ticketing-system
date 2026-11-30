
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

import {
  Ticket,
  TicketCheck,
  Clock3,
  CircleDot,
  Activity,
  TrendingUp,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

const STATUS_COLORS = [
  "#3B82F6",
  "#F59E0B",
  "#8B5CF6",
  "#10B981",
  "#EF4444",
  "#F97316",
];

const StatCard = ({ title, value, icon: Icon, color, description }) => (
  <div className="group relative min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg sm:p-5 lg:p-6">
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <p className="break-words text-xs font-medium text-slate-500 sm:text-sm">
          {title}
        </p>

        <h2 className="mt-2 break-words text-2xl font-bold tracking-tight text-slate-800 sm:mt-3 sm:text-3xl">
          {value}
        </h2>

        <p className="mt-2 text-xs leading-relaxed text-slate-400">
          {description}
        </p>
      </div>

      <div className={`shrink-0 rounded-xl p-2.5 sm:p-3 ${color}`}>
        <Icon size={22} className="sm:h-6 sm:w-6" />
      </div>
    </div>

    <div className="absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r from-blue-500 to-indigo-500 opacity-0 transition-opacity group-hover:opacity-100" />
  </div>
);

const ChartCard = ({ title, subtitle, children, className = "" }) => (
  <div
    className={`min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5 lg:p-6 ${className}`}
  >
    <div className="mb-4 sm:mb-6">
      <h2 className="break-words text-sm font-bold text-slate-800 sm:text-base">
        {title}
      </h2>

      <p className="mt-1 text-xs leading-relaxed text-slate-400">
        {subtitle}
      </p>
    </div>

    {children}
  </div>
);

function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getDashboardSummary();

      if (response.success) {
        setSummary(response.summary);
      } else {
        setError(response.message || "Failed to load dashboard");
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to load dashboard"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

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

  const priorityChartData = [
    { name: "Low", tickets: summary?.priorityCounts?.low || 0 },
    { name: "Medium", tickets: summary?.priorityCounts?.medium || 0 },
    { name: "High", tickets: summary?.priorityCounts?.high || 0 },
    { name: "Urgent", tickets: summary?.priorityCounts?.urgent || 0 },
  ];

  const categoryChartData = (summary?.categoryCounts || []).map((item) => ({
    name: item.category,
    tickets: item.count,
  }));

  const recentActivities = summary?.recentActivities || [];

  if (loading) {
    return (
      <MainLayout>
        <div className="flex min-h-[50vh] flex-col items-center justify-center">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600 sm:h-12 sm:w-12" />
          <p className="mt-4 text-center text-sm font-medium text-slate-500">
            Loading your dashboard...
          </p>
        </div>
      </MainLayout>
    );
  }

  if (error && !summary) {
    return (
      <MainLayout>
        <div className="flex min-h-[50vh] flex-col items-center justify-center rounded-2xl border border-red-100 bg-white p-5 text-center sm:p-8">
          <AlertCircle size={36} className="text-red-500 sm:h-10 sm:w-10" />

          <h2 className="mt-4 text-base font-bold text-slate-800 sm:text-lg">
            Unable to load dashboard
          </h2>

          <p className="mt-2 break-words text-sm text-slate-500">
            {error}
          </p>

          <button
            onClick={fetchDashboard}
            className="mt-5 flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            <RefreshCw size={16} />
            Try Again
          </button>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="mx-auto w-full min-w-0 max-w-[1600px] space-y-6 pb-6 sm:space-y-7 sm:pb-8">

        {/* PAGE HEADER */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-widest text-blue-600">
              Overview
            </p>

            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-800 sm:text-3xl">
              Dashboard
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-500">
              Welcome back! Here's what's happening with your support tickets.
            </p>
          </div>

          <button
            onClick={fetchDashboard}
            disabled={loading}
            className="flex w-full shrink-0 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 shadow-sm transition hover:border-blue-300 hover:text-blue-600 disabled:opacity-50 sm:w-fit"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        {/* STATISTICS */}
        <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 2xl:grid-cols-4">
          <StatCard
            title="Total Tickets"
            value={summary?.totalTickets ?? 0}
            icon={Ticket}
            color="bg-blue-50 text-blue-600"
            description="All tickets in the system"
          />

          <StatCard
            title="Open Tickets"
            value={summary?.statusCounts?.open ?? 0}
            icon={CircleDot}
            color="bg-indigo-50 text-indigo-600"
            description="Waiting for attention"
          />

          <StatCard
            title="Pending Tickets"
            value={summary?.statusCounts?.pending ?? 0}
            icon={Clock3}
            color="bg-amber-50 text-amber-600"
            description="Awaiting further action"
          />

          <StatCard
            title="Resolved Tickets"
            value={summary?.statusCounts?.resolved ?? 0}
            icon={TicketCheck}
            color="bg-emerald-50 text-emerald-600"
            description="Successfully resolved"
          />
        </div>

        {/* TICKET ANALYTICS */}
        <section className="min-w-0">
          <div className="mb-4 flex items-center gap-2">
            <TrendingUp size={19} className="shrink-0 text-blue-600" />

            <h2 className="text-base font-bold text-slate-800 sm:text-lg">
              Ticket Analytics
            </h2>
          </div>

          <div className="grid min-w-0 grid-cols-1 gap-4 sm:gap-5 xl:grid-cols-2">

            {/* STATUS CHART */}
            <ChartCard
              title="Ticket Status Distribution"
              subtitle="Breakdown of tickets by their current status"
            >
              <div className="h-[270px] w-full min-w-0 sm:h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={statusChartData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="43%"
                      outerRadius="65%"
                      innerRadius="42%"
                      paddingAngle={3}
                      labelLine={false}
                    >
                      {statusChartData.map((entry, index) => (
                        <Cell
                          key={entry.name}
                          fill={STATUS_COLORS[index]}
                          stroke="none"
                        />
                      ))}
                    </Pie>

                    <Tooltip
                      contentStyle={{
                        borderRadius: "12px",
                        border: "1px solid #E2E8F0",
                        fontSize: "12px",
                      }}
                    />

                    <Legend
                      verticalAlign="bottom"
                      iconType="circle"
                      iconSize={8}
                      wrapperStyle={{
                        fontSize: "11px",
                        paddingTop: "8px",
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </ChartCard>

            {/* PRIORITY CHART */}
            <ChartCard
              title="Ticket Priority Distribution"
              subtitle="Number of tickets across different priority levels"
            >
              <div className="h-[270px] w-full min-w-0 sm:h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={priorityChartData}
                    margin={{ top: 10, right: 5, left: -20, bottom: 5 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="#E2E8F0"
                    />

                    <XAxis
                      dataKey="name"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "#64748B", fontSize: 11 }}
                      interval={0}
                    />

                    <YAxis
                      allowDecimals={false}
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "#94A3B8", fontSize: 11 }}
                      width={35}
                    />

                    <Tooltip
                      cursor={{ fill: "#F1F5F9" }}
                      contentStyle={{
                        borderRadius: "12px",
                        border: "1px solid #E2E8F0",
                        fontSize: "12px",
                      }}
                    />

                    <Bar
                      dataKey="tickets"
                      name="Tickets"
                      fill="#3B82F6"
                      radius={[7, 7, 0, 0]}
                      maxBarSize={48}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </ChartCard>

            {/* CATEGORY CHART */}
            <ChartCard
              title="Category-wise Ticket Distribution"
              subtitle="Tickets grouped by support category"
              className="xl:col-span-2"
            >
              {categoryChartData.length > 0 ? (
                <div className="h-[280px] w-full min-w-0 overflow-hidden sm:h-[320px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={categoryChartData}
                      margin={{ top: 10, right: 5, left: -20, bottom: 5 }}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        vertical={false}
                        stroke="#E2E8F0"
                      />

                      <XAxis
                        dataKey="name"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: "#64748B", fontSize: 11 }}
                        interval={0}
                        angle={categoryChartData.length > 4 ? -20 : 0}
                        textAnchor={categoryChartData.length > 4 ? "end" : "middle"}
                        height={categoryChartData.length > 4 ? 65 : 35}
                      />

                      <YAxis
                        allowDecimals={false}
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: "#94A3B8", fontSize: 11 }}
                        width={35}
                      />

                      <Tooltip
                        contentStyle={{
                          borderRadius: "12px",
                          border: "1px solid #E2E8F0",
                          fontSize: "12px",
                        }}
                      />

                      <Bar
                        dataKey="tickets"
                        name="Tickets"
                        fill="#8B5CF6"
                        radius={[7, 7, 0, 0]}
                        maxBarSize={55}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="flex h-64 flex-col items-center justify-center text-center">
                  <Ticket size={35} className="text-slate-300" />

                  <p className="mt-3 text-sm font-medium text-slate-500">
                    No category data available
                  </p>
                </div>
              )}
            </ChartCard>
          </div>
        </section>

        {/* RECENT ACTIVITY */}
        <section className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-3 border-b border-slate-100 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-5">
            <div className="flex min-w-0 items-center gap-3">
              <div className="shrink-0 rounded-xl bg-blue-50 p-2.5 text-blue-600">
                <Activity size={20} />
              </div>

              <div className="min-w-0">
                <h2 className="font-bold text-slate-800">
                  Recent Activity
                </h2>

                <p className="mt-1 text-xs leading-relaxed text-slate-400">
                  Latest updates from your support system
                </p>
              </div>
            </div>

            <span className="w-fit shrink-0 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-600">
              {recentActivities.length} Activities
            </span>
          </div>

          {recentActivities.length > 0 ? (
            <div className="divide-y divide-slate-100">
              {recentActivities.map((activity) => (
                <div
                  key={activity._id}
                  className="flex min-w-0 flex-col gap-3 px-4 py-4 transition hover:bg-slate-50 sm:flex-row sm:items-center sm:justify-between sm:px-6"
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <div className="mt-1 shrink-0 rounded-full bg-indigo-50 p-2 text-indigo-600">
                      <Activity size={16} />
                    </div>

                    <div className="min-w-0">
                      <p className="break-words text-sm font-semibold capitalize text-slate-800">
                        {activity.action?.replace(/_/g, " ")}
                      </p>

                      <p className="mt-1 break-words text-xs text-slate-500">
                        By{" "}
                        {activity.actorId?.name ||
                          activity.actorId?.email ||
                          "System"}
                      </p>

                      <p className="mt-1 break-words text-xs text-slate-400">
                        Ticket:{" "}
                        {activity.ticketId?.ticketNumber || "N/A"}
                      </p>
                    </div>
                  </div>

                  <p className="pl-11 text-xs text-slate-400 sm:shrink-0 sm:pl-0">
                    {activity.createdAt
                      ? new Date(activity.createdAt).toLocaleString()
                      : "Date unavailable"}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center px-4 py-12 text-center">
              <Activity size={35} className="text-slate-300" />

              <p className="mt-3 text-sm font-medium text-slate-500">
                No recent activity available
              </p>

              <p className="mt-1 text-xs text-slate-400">
                Ticket activities will appear here.
              </p>
            </div>
          )}
        </section>
      </div>
    </MainLayout>
  );
}

export default Dashboard;
