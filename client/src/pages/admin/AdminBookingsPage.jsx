import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { Search, Download, ArrowUpRight, SlidersHorizontal } from "lucide-react";
import { adminAPI } from "../../services/endpoints";
import { getErrorMessage } from "../../services/api";
import { useRealtime } from "../../context/RealtimeContext";
import { BOOKING_STATUSES, CATEGORIES, POPULAR_AREAS } from "../../utils/constants";
import { capitalizeArea, formatDateTime, formatPKR } from "../../utils/formatters";
import StatusBadge from "../../components/common/StatusBadge";
import Pagination from "../../components/common/Pagination";
import { EmptyState, ErrorBanner, SkeletonTable } from "../../components/common/Feedback";

export default function AdminBookingsPage() {
  const { lastBookingEvent } = useRealtime() || {};
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [category, setCategory] = useState("");
  const [area, setArea] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [page, setPage] = useState(1);

  const [bookings, setBookings] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState("");

  const buildParams = useCallback(() => {
    const p = { page, limit: 15 };
    if (search.trim()) p.search = search.trim();
    if (status) p.status = status;
    if (category) p.category = category;
    if (area) p.area = area.trim().toLowerCase();
    if (from) p.from = from;
    if (to) p.to = to;
    return p;
  }, [page, search, status, category, area, from, to]);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await adminAPI.bookings(buildParams());
      setBookings(data.data || []);
      setPagination(data.pagination);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [buildParams]);

  useEffect(() => {
    loadBookings();
  }, [loadBookings, lastBookingEvent]);

  const handleExportCsv = async () => {
    setExporting(true);
    setError("");
    try {
      const { page: _p, limit: _l, ...filterOnly } = buildParams();
      const res = await adminAPI.exportBookingsCsv(filterOnly);
      const blob = new Blob([res.data], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `sahulat-bookings-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 pb-5 border-b border-[#DADDD3]">
        <div>
          <span className="section-kicker">Global Ledger</span>
          <h1 className="font-display text-3xl font-bold uppercase mt-1">
            All Bookings
          </h1>
        </div>
        <button
          type="button"
          onClick={handleExportCsv}
          disabled={exporting}
          className="btn-lime text-xs"
        >
          <Download className="w-4 h-4" />
          {exporting ? "Exporting..." : "Export CSV"}
        </button>
      </div>

      {/* Filters */}
      <div className="citrus-card p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end">
        <div className="lg:col-span-2">
          <label className="citrus-label">Search Tracking / Service</label>
          <div className="relative">
            <Search className="w-4 h-4 text-[#9A9E96] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="SH-2026-0001 or AC repair"
              className="citrus-input pl-9"
            />
          </div>
        </div>

        <div>
          <label className="citrus-label">Status</label>
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="citrus-input"
          >
            <option value="">All Statuses</option>
            {BOOKING_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="citrus-label">Category</label>
          <select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
            className="citrus-input"
          >
            <option value="">All Categories</option>
            {CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="citrus-label">Area</label>
          <select
            value={area}
            onChange={(e) => {
              setArea(e.target.value);
              setPage(1);
            }}
            className="citrus-input"
          >
            <option value="">All Areas</option>
            {POPULAR_AREAS.map((a) => (
              <option key={a.value} value={a.value}>
                {a.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <button
            type="button"
            onClick={() => {
              setSearch("");
              setStatus("");
              setCategory("");
              setArea("");
              setFrom("");
              setTo("");
              setPage(1);
            }}
            className="btn-outline w-full justify-center py-2.5 text-xs"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" /> Reset
          </button>
        </div>

        <div>
          <label className="citrus-label">From Date</label>
          <input
            type="date"
            value={from}
            onChange={(e) => {
              setFrom(e.target.value);
              setPage(1);
            }}
            className="citrus-input"
          />
        </div>

        <div>
          <label className="citrus-label">To Date</label>
          <input
            type="date"
            value={to}
            onChange={(e) => {
              setTo(e.target.value);
              setPage(1);
            }}
            className="citrus-input"
          />
        </div>
      </div>

      <ErrorBanner message={error} onRetry={loadBookings} />

      {loading ? (
        <SkeletonTable rows={6} />
      ) : bookings.length > 0 ? (
        <div className="citrus-card overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#DADDD3] bg-[#F4F3EB] text-[11px] font-semibold uppercase tracking-wider text-[#30352F]">
                <th className="py-3 px-4">Tracking</th>
                <th className="py-3 px-4">Service</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Provider</th>
                <th className="py-3 px-4">Area</th>
                <th className="py-3 px-4">Price</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Scheduled</th>
                <th className="py-3 px-4"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DADDD3]">
              {bookings.map((b) => (
                <tr key={b._id} className="hover:bg-[#F4F3EB]/50">
                  <td className="py-3 px-4 font-mono text-xs font-bold">
                    {b.trackingNumber}
                  </td>
                  <td className="py-3 px-4 font-medium">{b.serviceName}</td>
                  <td className="py-3 px-4 text-xs text-[#30352F]">
                    {b.customer?.name || "—"}
                  </td>
                  <td className="py-3 px-4 text-xs text-[#30352F]">
                    {b.provider?.name || "Unassigned"}
                  </td>
                  <td className="py-3 px-4 text-xs">{capitalizeArea(b.area)}</td>
                  <td className="py-3 px-4 font-mono font-bold">
                    {formatPKR(b.price)}
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex flex-col gap-1 items-start">
                      <StatusBadge status={b.status} />
                      <StatusBadge status={b.paymentStatus} />
                    </div>
                  </td>
                  <td className="py-3 px-4 font-mono text-xs text-[#9A9E96]">
                    {formatDateTime(b.scheduledAt)}
                  </td>
                  <td className="py-3 px-4">
                    <Link
                      to={`/admin/bookings/${b._id}`}
                      className="inline-flex items-center gap-1 text-xs font-bold underline"
                    >
                      Inspect <ArrowUpRight className="w-3.5 h-3.5" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="p-4">
            <Pagination pagination={pagination} onPageChange={setPage} />
          </div>
        </div>
      ) : (
        <EmptyState
          title="No bookings match filters"
          description="Try broadening your date range, category, or status filter."
        />
      )}
    </div>
  );
}
