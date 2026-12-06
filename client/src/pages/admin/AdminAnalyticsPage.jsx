import { useEffect, useState, useCallback } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell,
} from "recharts";
import { adminAPI } from "../../services/endpoints";
import { getErrorMessage } from "../../services/api";
import { BOOKING_STATUSES } from "../../utils/constants";
import { capitalizeArea, formatPKR } from "../../utils/formatters";
import StatCard from "../../components/dashboard/StatCard";
import { ErrorBanner, SkeletonCard } from "../../components/common/Feedback";

export default function AdminAnalyticsPage() {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = {};
      if (from) params.from = from;
      if (to) params.to = to;
      const { data } = await adminAPI.stats(params);
      setStats(data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [from, to]);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  const byStatus = BOOKING_STATUSES.map((st) => ({
    status: st,
    count: stats?.bookingsByStatus?.[st] || 0,
  }));

  const byCategory = (stats?.bookingsByCategory || []).map((c) => ({
    category: c.category.toUpperCase(),
    bookings: c.bookings,
    revenue: c.revenue,
  }));

  const byArea = (stats?.bookingsByArea || []).map((a) => ({
    area: capitalizeArea(a.area),
    bookings: a.bookings,
    revenue: a.revenue,
  }));

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-[#DADDD3]">
        <div>
          <span className="section-kicker">Real-Time Aggregations</span>
          <h1 className="font-display text-3xl font-bold uppercase mt-1">
            Platform Analytics
          </h1>
        </div>

        <div className="flex flex-wrap items-end gap-2">
          <div>
            <label className="citrus-label">From</label>
            <input
              type="date"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              className="citrus-input py-1.5"
            />
          </div>
          <div>
            <label className="citrus-label">To</label>
            <input
              type="date"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              className="citrus-input py-1.5"
            />
          </div>
          {(from || to) && (
            <button
              type="button"
              onClick={() => {
                setFrom("");
                setTo("");
              }}
              className="btn-outline py-2 px-3 text-xs"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      <ErrorBanner message={error} onRetry={loadAnalytics} />

      {loading && !stats ? (
        <SkeletonCard rows={6} />
      ) : (
        <>
          {/* Revenue Overview */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <StatCard
              variant="lime"
              label="Simulated Revenue Collected"
              value={formatPKR(stats?.revenue?.collected || 0)}
              subtext={`${stats?.revenue?.payments || 0} settled payments`}
            />
            <StatCard
              variant="dark"
              label="Refunded Amount"
              value={formatPKR(stats?.revenue?.refunded || 0)}
              subtext="Returned to customer wallets"
            />
            <StatCard
              label="Total Bookings in Range"
              value={stats?.totalBookings || 0}
              subtext={`Currency: ${stats?.revenue?.currency || "PKR"}`}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Bookings by Status */}
            <div className="citrus-card p-6 space-y-4">
              <h2 className="font-display text-lg font-bold uppercase">
                Bookings by Status
              </h2>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={byStatus}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#DADDD3" vertical={false} />
                    <XAxis dataKey="status" tick={{ fontSize: 11, fill: "#30352F" }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#30352F" }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#171917",
                        border: "1px solid #30352F",
                        color: "#F4F3EB",
                        fontSize: "12px",
                      }}
                    />
                    <Bar dataKey="count" fill="#D5FF36" stroke="#171917" strokeWidth={1} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Bookings & Revenue by Category */}
            <div className="citrus-card p-6 space-y-4">
              <h2 className="font-display text-lg font-bold uppercase">
                Bookings &amp; Revenue by Category
              </h2>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={byCategory}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#DADDD3" vertical={false} />
                    <XAxis dataKey="category" tick={{ fontSize: 11, fill: "#30352F" }} />
                    <YAxis yAxisId="left" allowDecimals={false} tick={{ fontSize: 11, fill: "#30352F" }} />
                    <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11, fill: "#9A9E96" }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#171917",
                        border: "1px solid #30352F",
                        color: "#F4F3EB",
                        fontSize: "12px",
                      }}
                    />
                    <Bar yAxisId="left" dataKey="bookings" name="Bookings" fill="#171917" />
                    <Bar yAxisId="right" dataKey="revenue" name="Revenue (PKR)" fill="#D5FF36" stroke="#171917" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Bookings by Area */}
          <div className="citrus-card p-6 space-y-4">
            <h2 className="font-display text-lg font-bold uppercase">
              Bookings &amp; Revenue by Service Area
            </h2>
            {byArea.length > 0 ? (
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={byArea} layout="vertical" margin={{ left: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#DADDD3" horizontal={false} />
                    <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: "#30352F" }} />
                    <YAxis type="category" dataKey="area" width={110} tick={{ fontSize: 11, fill: "#171917" }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#171917",
                        border: "1px solid #30352F",
                        color: "#F4F3EB",
                        fontSize: "12px",
                      }}
                    />
                    <Bar dataKey="bookings" name="Bookings">
                      {byArea.map((entry, idx) => (
                        <Cell
                          key={entry.area}
                          fill={idx % 2 === 0 ? "#D5FF36" : "#171917"}
                          stroke="#171917"
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <p className="text-sm text-[#9A9E96]">
                No area data available for the selected date range.
              </p>
            )}
          </div>
        </>
      )}
    </div>
  );
}
