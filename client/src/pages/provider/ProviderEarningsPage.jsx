import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { Banknote, CheckCircle2, Clock, Receipt } from "lucide-react";
import { bookingsAPI } from "../../services/endpoints";
import { getErrorMessage } from "../../services/api";
import { BOOKING_STATUS } from "../../utils/constants";
import { formatDate, formatPKR } from "../../utils/formatters";
import StatCard from "../../components/dashboard/StatCard";
import StatusBadge from "../../components/common/StatusBadge";
import { EmptyState, ErrorBanner, SkeletonTable } from "../../components/common/Feedback";

export default function ProviderEarningsPage() {
  const [completed, setCompleted] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadEarnings = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await bookingsAPI.list({
        status: BOOKING_STATUS.COMPLETED,
        limit: 50,
      });
      setCompleted(data.data || []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadEarnings();
  }, [loadEarnings]);

  const paidJobs = completed.filter((b) => b.paymentStatus === "paid");
  const unpaidJobs = completed.filter((b) => b.paymentStatus === "unpaid");
  const paidTotal = paidJobs.reduce((acc, b) => acc + (b.price || 0), 0);
  const pendingTotal = unpaidJobs.reduce((acc, b) => acc + (b.price || 0), 0);

  return (
    <div className="space-y-8">
      <div className="pb-5 border-b border-[#DADDD3]">
        <span className="section-kicker">Provider Earnings</span>
        <h1 className="font-display text-3xl font-bold uppercase mt-1">
          Earnings Summary
        </h1>
      </div>

      <ErrorBanner message={error} onRetry={loadEarnings} />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          variant="lime"
          label="Paid Earnings"
          value={formatPKR(paidTotal)}
          subtext={`${paidJobs.length} settled job(s)`}
          icon={Banknote}
        />
        <StatCard
          variant="dark"
          label="Pending Customer Payment"
          value={formatPKR(pendingTotal)}
          subtext={`${unpaidJobs.length} completed unpaid`}
          icon={Clock}
        />
        <StatCard
          label="Total Completed Jobs"
          value={completed.length}
          subtext="Across all categories"
          icon={CheckCircle2}
        />
      </div>

      {loading ? (
        <SkeletonTable rows={5} />
      ) : completed.length > 0 ? (
        <div className="citrus-card overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#DADDD3] bg-[#F4F3EB] text-[11px] font-semibold uppercase tracking-wider text-[#30352F]">
                <th className="py-3 px-4">Tracking #</th>
                <th className="py-3 px-4">Service</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Amount</th>
                <th className="py-3 px-4">Payment</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Receipt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DADDD3]">
              {completed.map((b) => (
                <tr key={b._id} className="hover:bg-[#F4F3EB]/50">
                  <td className="py-3 px-4 font-mono text-xs font-bold">
                    {b.trackingNumber}
                  </td>
                  <td className="py-3 px-4 font-medium">{b.serviceName}</td>
                  <td className="py-3 px-4 text-[#30352F]">{b.customer?.name}</td>
                  <td className="py-3 px-4 font-mono font-bold">
                    {formatPKR(b.price)}
                  </td>
                  <td className="py-3 px-4">
                    <StatusBadge status={b.paymentStatus} />
                  </td>
                  <td className="py-3 px-4 font-mono text-xs text-[#9A9E96]">
                    {formatDate(b.updatedAt)}
                  </td>
                  <td className="py-3 px-4">
                    {b.paymentStatus !== "unpaid" ? (
                      <Link
                        to={`/provider/jobs/${b._id}/receipt`}
                        className="inline-flex items-center gap-1 text-xs font-bold underline"
                      >
                        <Receipt className="w-3.5 h-3.5" /> Receipt
                      </Link>
                    ) : (
                      <span className="text-xs text-[#9A9E96]">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState
          title="No completed jobs yet"
          description="Completed bookings and customer settlements will appear here."
        />
      )}
    </div>
  );
}
