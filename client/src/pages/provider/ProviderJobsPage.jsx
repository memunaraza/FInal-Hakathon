import { useEffect, useState, useCallback } from "react";
import { bookingsAPI } from "../../services/endpoints";
import { getErrorMessage } from "../../services/api";
import { useRealtime } from "../../context/RealtimeContext";
import { BOOKING_STATUSES } from "../../utils/constants";
import BookingCard from "../../components/cards/BookingCard";
import Pagination from "../../components/common/Pagination";
import { EmptyState, ErrorBanner, SkeletonCard } from "../../components/common/Feedback";

export default function ProviderJobsPage() {
  const { lastBookingEvent } = useRealtime() || {};
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [jobs, setJobs] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadJobs = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = { page, limit: 10 };
      if (statusFilter) params.status = statusFilter;
      const { data } = await bookingsAPI.list(params);
      setJobs(data.data || []);
      setPagination(data.pagination);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter]);

  useEffect(() => {
    loadJobs();
  }, [loadJobs, lastBookingEvent]);

  return (
    <div className="space-y-6">
      <div className="pb-5 border-b border-[#DADDD3]">
        <span className="section-kicker">Assigned Bookings</span>
        <h1 className="font-display text-3xl font-bold uppercase mt-1">
          My Jobs
        </h1>
      </div>

      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => {
            setStatusFilter("");
            setPage(1);
          }}
          className={`px-3 py-1.5 text-xs font-display font-bold uppercase border ${
            statusFilter === ""
              ? "bg-[#171917] text-[#D5FF36] border-[#171917]"
              : "bg-white border-[#DADDD3]"
          }`}
        >
          All
        </button>
        {BOOKING_STATUSES.filter((s) => s !== "Requested").map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => {
              setStatusFilter(st);
              setPage(1);
            }}
            className={`px-3 py-1.5 text-xs font-display font-bold uppercase border ${
              statusFilter === st
                ? "bg-[#D5FF36] text-[#171917] border-[#171917]"
                : "bg-white border-[#DADDD3]"
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      <ErrorBanner message={error} onRetry={loadJobs} />

      {loading ? (
        <SkeletonCard rows={3} />
      ) : jobs.length > 0 ? (
        <div className="space-y-4">
          {jobs.map((j) => (
            <BookingCard
              key={j._id}
              booking={j}
              detailPath={`/provider/jobs/${j._id}`}
            />
          ))}
          <Pagination pagination={pagination} onPageChange={setPage} />
        </div>
      ) : (
        <EmptyState
          title="No assigned jobs"
          description="Accept an incoming request to start managing your field schedule."
        />
      )}
    </div>
  );
}
