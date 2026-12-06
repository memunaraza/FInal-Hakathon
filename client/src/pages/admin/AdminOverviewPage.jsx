import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import {
  Users,
  ShieldCheck,
  Clock,
  CalendarCheck,
  CheckCircle2,
  XCircle,
  Banknote,
  ArrowUpRight,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
} from "recharts";
import { adminAPI } from "../../services/endpoints";
import { getErrorMessage } from "../../services/api";
import { useRealtime } from "../../context/RealtimeContext";
import { BOOKING_STATUSES } from "../../utils/constants";
import { formatPKR } from "../../utils/formatters";
import StatCard from "../../components/dashboard/StatCard";
import { ErrorBanner, SkeletonCard } from "../../components/common/Feedback";

export default function AdminOverviewPage() {
  const { lastBookingEvent, lastApplicationEvent } = useRealtime() || {};
  const [stats, setStats] = useState(null);
  const [verifiedProvidersCount, setVerifiedProvidersCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadStats = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [sRes, vpRes] = await Promise.all([
        adminAPI.stats(),
        adminAPI.providers({ status: "verified", limit: 1 }),
      ]);
      setStats(sRes.data);
      setVerifiedProvidersCount(vpRes.data?.pagination?.total ?? 0);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats, lastBookingEvent, lastApplicationEvent]);

  if (loading && !stats) return <SkeletonCard rows={6} />;

  const byStatus = stats?.bookingsByStatus || {};
  const usersByRole = stats?.usersByRole || {};
  const totalUsers =
    (usersByRole.customer || 0) +
    (usersByRole.provider || 0) +
    (usersByRole.admin || 0);
  const activeBookings =
    (byStatus.Requested || 0) +
    (byStatus.Accepted || 0) +
    (byStatus["On the way"] || 0) +
    (byStatus["In Progress"] || 0);

  const statusChart = BOOKING_STATUSES.map((st) => ({
    name: st,
    count: byStatus[st] || 0,
    color:
      st === "Completed"
        ? "#3A9D66"
        : st === "Cancelled"
        ? "#D94C4C"
        : st === "Accepted"
        ? "#D5FF36"
        : st === "Requested"
        ? "#E7A93B"
        : "#30352F",
  }));

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#DADDD3]">
        <div>
          <span className="section-kicker">Sahulat Command Center</span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold uppercase mt-1">
            Platform Overview
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/admin/verification" className="btn-lime text-xs">
            Review Applications ({stats?.pendingProviderApplications || 0})
          </Link>
          <Link to="/admin/analytics" className="btn-outline text-xs">
            Full Analytics <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      <ErrorBanner message={error} onRetry={loadStats} />

      {/* Top Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard
          variant="lime"
          label="Simulated Revenue"
          value={formatPKR(stats?.revenue?.collected || 0)}
          subtext={`${stats?.revenue?.payments || 0} paid · ${formatPKR(
            stats?.revenue?.refunded || 0
          )} refunded`}
          icon={Banknote}
        />
        <StatCard
          variant="dark"
          label="Pending Approvals"
          value={stats?.pendingProviderApplications || 0}
          subtext={`${verifiedProvidersCount} verified providers`}
          icon={ShieldCheck}
        />
        <StatCard
          label="Total Bookings"
          value={stats?.totalBookings || 0}
          subtext={`${activeBookings} active right now`}
          icon={CalendarCheck}
        />
        <StatCard
          label="Completed"
          value={byStatus.Completed || 0}
          subtext={`${byStatus.Cancelled || 0} cancelled`}
          icon={CheckCircle2}
        />
        <StatCard
          label="Total Users"
          value={totalUsers}
          subtext={`${usersByRole.customer || 0} customers · ${
            usersByRole.provider || 0
          } pros`}
          icon={Users}
        />
      </div>

      {/* Breakdown Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 citrus-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold uppercase">
              Bookings by Status
            </h2>
            <Link to="/admin/bookings" className="text-xs font-bold underline">
              Explore Bookings
            </Link>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={statusChart}>
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 11, fill: "#30352F" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 11, fill: "#9A9E96" }}
                  axisLine={false}
                  tickLine={false}
                  width={28}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#171917",
                    border: "1px solid #30352F",
                    color: "#F4F3EB",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="count">
                  {statusChart.map((e) => (
                    <Cell
                      key={e.name}
                      fill={e.color}
                      stroke="#171917"
                      strokeWidth={1}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 citrus-card p-6 space-y-5">
          <h2 className="font-display text-lg font-bold uppercase">
            Operational Summary
          </h2>
          <div className="divide-y divide-[#DADDD3] text-sm">
            {[
              { label: "Total Customers", value: usersByRole.customer || 0, icon: Users },
              { label: "Total Providers", value: usersByRole.provider || 0, icon: Users },
              { label: "Verified Providers", value: verifiedProvidersCount, icon: ShieldCheck },
              {
                label: "Active Bookings",
                value: activeBookings,
                icon: Clock,
              },
              {
                label: "Cancelled Bookings",
                value: byStatus.Cancelled || 0,
                icon: XCircle,
              },
            ].map((row) => {
              const Icon = row.icon;
              return (
                <div
                  key={row.label}
                  className="py-3 flex items-center justify-between gap-3"
                >
                  <span className="flex items-center gap-2 text-[#30352F]">
                    <Icon className="w-4 h-4 text-[#9A9E96]" />
                    {row.label}
                  </span>
                  <span className="font-display font-bold text-base">
                    {row.value}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
