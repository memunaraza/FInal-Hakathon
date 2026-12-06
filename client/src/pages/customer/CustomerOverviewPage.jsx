import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import {
  Wallet,
  CalendarCheck,
  Clock,
  CheckCircle2,
  Plus,
  Bell,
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
import { useAuth } from "../../context/AuthContext";
import { useRealtime } from "../../context/RealtimeContext";
import { bookingsAPI, walletAPI } from "../../services/endpoints";
import { getErrorMessage } from "../../services/api";
import { ACTIVE_STATUSES, BOOKING_STATUS } from "../../utils/constants";
import { formatPKR, formatRelativeTime } from "../../utils/formatters";
import StatCard from "../../components/dashboard/StatCard";
import BookingCard from "../../components/cards/BookingCard";
import { EmptyState, ErrorBanner, SkeletonCard } from "../../components/common/Feedback";

export default function CustomerOverviewPage() {
  const { user, updateWalletBalance } = useAuth();
  const { notifications, unreadCount, lastBookingEvent } = useRealtime() || {
    notifications: [],
    unreadCount: 0,
  };

  const [bookings, setBookings] = useState([]);
  const [balance, setBalance] = useState(user?.walletBalance ?? 0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [bRes, wRes] = await Promise.all([
        bookingsAPI.list({ limit: 50 }),
        walletAPI.get({ limit: 1 }),
      ]);
      setBookings(bRes.data?.data || []);
      if (typeof wRes.data?.balance === "number") {
        setBalance(wRes.data.balance);
        updateWalletBalance(wRes.data.balance);
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [updateWalletBalance]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard, lastBookingEvent]);

  const totalBookings = bookings.length;
  const activeCount = bookings.filter((b) => ACTIVE_STATUSES.includes(b.status)).length;
  const completedCount = bookings.filter((b) => b.status === BOOKING_STATUS.COMPLETED).length;

  const statusChartData = [
    { name: "Requested", count: bookings.filter((b) => b.status === "Requested").length, color: "#E7A93B" },
    { name: "Active", count: bookings.filter((b) => ["Accepted", "On the way", "In Progress"].includes(b.status)).length, color: "#D5FF36" },
    { name: "Completed", count: completedCount, color: "#3A9D66" },
    { name: "Cancelled", count: bookings.filter((b) => b.status === "Cancelled").length, color: "#D94C4C" },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#DADDD3]">
        <div>
          <span className="section-kicker">Customer Overview</span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold uppercase mt-1">
            Salaam, {user?.name}
          </h1>
          <p className="text-sm text-[#30352F] mt-1">
            Track live bookings, manage your Sahulat Wallet, and download verified receipts.
          </p>
        </div>

        <Link to="/book" className="btn-lime shrink-0">
          <Plus className="w-4 h-4" /> Book a Service
        </Link>
      </div>

      <ErrorBanner message={error} onRetry={loadDashboard} />

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          variant="lime"
          label="Wallet Balance"
          value={formatPKR(balance)}
          subtext="Simulated Sahulat Wallet"
          icon={Wallet}
        />
        <StatCard
          label="Total Bookings"
          value={totalBookings}
          subtext="All-time service requests"
          icon={CalendarCheck}
        />
        <StatCard
          variant="dark"
          label="Active Bookings"
          value={activeCount}
          subtext="Requested to In Progress"
          icon={Clock}
        />
        <StatCard
          label="Completed"
          value={completedCount}
          subtext="Ready for review & receipt"
          icon={CheckCircle2}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recent Bookings */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold uppercase">
              Recent Bookings
            </h2>
            <Link
              to="/customer/bookings"
              className="text-xs font-display font-bold uppercase tracking-wider underline hover:no-underline"
            >
              View All
            </Link>
          </div>

          {loading ? (
            <SkeletonCard rows={3} />
          ) : bookings.length > 0 ? (
            <div className="space-y-3">
              {bookings.slice(0, 4).map((b) => (
                <BookingCard
                  key={b._id}
                  booking={b}
                  detailPath={`/customer/bookings/${b._id}`}
                />
              ))}
            </div>
          ) : (
            <EmptyState
              title="No bookings yet"
              description="Book your first home, health, utility, or tutoring service in minutes."
              action={
                <Link to="/book" className="btn-lime text-xs">
                  Book First Service <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              }
            />
          )}
        </div>

        {/* Right Column: Chart + Notifications */}
        <div className="lg:col-span-4 space-y-6">
          <div className="citrus-card p-5 space-y-4">
            <h3 className="font-display text-xs font-bold uppercase tracking-[0.14em] text-[#30352F]">
              Booking Activity
            </h3>
            <div className="h-44">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={statusChartData}>
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#30352F" }} axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#9A9E96" }} axisLine={false} tickLine={false} width={24} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#171917",
                      border: "1px solid #30352F",
                      color: "#F4F3EB",
                      fontSize: "12px",
                    }}
                  />
                  <Bar dataKey="count">
                    {statusChartData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} stroke="#171917" strokeWidth={1} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="citrus-card p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xs font-bold uppercase tracking-[0.14em] text-[#30352F] flex items-center gap-2">
                <Bell className="w-3.5 h-3.5" /> Notifications ({unreadCount})
              </h3>
              <Link to="/customer/notifications" className="text-xs font-bold underline">
                All
              </Link>
            </div>

            {notifications.length > 0 ? (
              <div className="divide-y divide-[#DADDD3]">
                {notifications.slice(0, 4).map((n) => (
                  <div key={n._id} className="py-2.5 first:pt-0 last:pb-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-xs font-bold text-[#171917]">
                        {n.title}
                      </span>
                      <span className="font-mono text-[10px] text-[#9A9E96]">
                        {formatRelativeTime(n.createdAt)}
                      </span>
                    </div>
                    <p className="text-xs text-[#30352F] mt-0.5">{n.message}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[#9A9E96]">No notifications yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
