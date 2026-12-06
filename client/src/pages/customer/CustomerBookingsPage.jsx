import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { Search, Plus } from "lucide-react";
import { bookingsAPI } from "../../services/endpoints";
import { getErrorMessage } from "../../services/api";
import { useRealtime } from "../../context/RealtimeContext";
import { BOOKING_STATUSES } from "../../utils/constants";
import BookingCard from "../../components/cards/BookingCard";
import Pagination from "../../components/common/Pagination";
import { EmptyState, ErrorBanner, SkeletonCard } from "../../components/common/Feedback";

export default function CustomerBookingsPage() {
  const { lastBookingEvent } = useRealtime() || {};
  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [bookings, setBookings] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadBookings = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = { page, limit: 10 };
      if (statusFilter) params.status = statusFilter;
      if (search.trim()) params.search = search.trim();
      const { data } = await bookingsAPI.list(params);
      setBookings(data.data || []);
      setPagination(data.pagination);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter, search]);

  useEffect(() => {
    loadBookings();
  }, [loadBookings, lastBookingEvent]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#DADDD3]">
        <div>
          <span className="section-kicker">Booking History</span>
          <h1 className="font-display text-3xl font-bold uppercase mt-1">
            My Bookings
          </h1>
        </div>
        <Link to="/book" className="btn-lime text-xs">
          <Plus className="w-4 h-4" /> New Booking
        </Link>
      </div>

      {/* Status Tabs */}
      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => {
            setStatusFilter("");
            setPage(1);
          }}
          className={`px-3 py-1.5 text-xs font-display font-bold uppercase tracking-wider border ${
            statusFilter === ""
              ? "bg-[#171917] text-[#D5FF36] border-[#171917]"
              : "bg-white text-[#30352F] border-[#DADDD3] hover:border-[#171917]"
          }`}
        >
          All
        </button>
        {BOOKING_STATUSES.map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => {
              setStatusFilter(st);
              setPage(1);
            }}
            className={`px-3 py-1.5 text-xs font-display font-bold uppercase tracking-wider border ${
              statusFilter === st
                ? "bg-[#D5FF36] text-[#171917] border-[#171917]"
                : "bg-white text-[#30352F] border-[#DADDD3] hover:border-[#171917]"
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-[#9A9E96] absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Search tracking # (SH-2026-...) or service name"
          className="citrus-input pl-10"
        />
      </div>

      <ErrorBanner message={error} onRetry={loadBookings} />

      {loading ? (
        <div className="space-y-3">
          <SkeletonCard rows={2} />
          <SkeletonCard rows={2} />
        </div>
      ) : bookings.length > 0 ? (
        <div className="space-y-4">
          {bookings.map((b) => (
            <BookingCard
              key={b._id}
              booking={b}
              detailPath={`/customer/bookings/${b._id}`}
            />
          ))}
          <Pagination pagination={pagination} onPageChange={setPage} />
        </div>
      ) : (
        <EmptyState
          title="No bookings found"
          description="No bookings match the selected status or search term."
          action={
            <Link to="/book" className="btn-lime text-xs">
              Create Booking
            </Link>
          }
        />
      )}
    </div>
  );
}
