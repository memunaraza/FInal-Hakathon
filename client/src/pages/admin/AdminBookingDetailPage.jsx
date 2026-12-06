import { useEffect, useState, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, XCircle, Receipt, ShieldCheck } from "lucide-react";
import { bookingsAPI } from "../../services/endpoints";
import { getErrorMessage } from "../../services/api";
import { BOOKING_STATUS } from "../../utils/constants";
import { capitalizeArea, formatDateTime, formatPKR } from "../../utils/formatters";
import BookingTimeline from "../../components/booking/BookingTimeline";
import StatusBadge from "../../components/common/StatusBadge";
import { ErrorBanner, SkeletonCard } from "../../components/common/Feedback";

export default function AdminBookingDetailPage() {
  const { id } = useParams();
  const [booking, setBooking] = useState(null);
  const [history, setHistory] = useState([]);
  const [providerInfo, setProviderInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancelNote, setCancelNote] = useState("");
  const [busy, setBusy] = useState(false);

  const loadOne = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await bookingsAPI.getOne(id);
      setBooking(data.booking);
      setHistory(data.history || []);
      setProviderInfo(data.providerInfo || null);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadOne();
  }, [loadOne]);

  const handleAdminCancel = async () => {
    if (busy || !booking) return;
    setBusy(true);
    setError("");
    try {
      await bookingsAPI.updateStatus(booking._id, {
        status: BOOKING_STATUS.CANCELLED,
        note: cancelNote.trim() || "Cancelled by admin",
      });
      await loadOne();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <SkeletonCard rows={5} />;

  if (error && !booking) {
    return (
      <div className="space-y-4">
        <Link to="/admin/bookings" className="btn-ghost">
          <ArrowLeft className="w-4 h-4" /> All Bookings
        </Link>
        <ErrorBanner message={error} onRetry={loadOne} />
      </div>
    );
  }

  const canAdminCancel = ![BOOKING_STATUS.COMPLETED, BOOKING_STATUS.CANCELLED].includes(
    booking.status
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/admin/bookings"
          className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#30352F] hover:text-[#171917]"
        >
          <ArrowLeft className="w-4 h-4" /> All Bookings
        </Link>

        {["paid", "refunded"].includes(booking.paymentStatus) && (
          <Link to={`/admin/bookings/${booking._id}/receipt`} className="btn-outline text-xs">
            <Receipt className="w-4 h-4" /> View Receipt
          </Link>
        )}
      </div>

      <ErrorBanner message={error} />

      <div className="citrus-card p-6 sm:p-8 shadow-citrus space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="font-mono text-xs font-bold bg-[#D5FF36] border border-[#171917] px-2.5 py-0.5">
              {booking.trackingNumber}
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-bold mt-2">
              {booking.serviceName}
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <StatusBadge status={booking.status} />
            <StatusBadge status={booking.paymentStatus} />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 bg-[#F4F3EB] border border-[#DADDD3] p-4 text-sm">
          <div>
            <span className="citrus-label">Customer</span>
            <p className="font-semibold">{booking.customer?.name}</p>
          </div>
          <div>
            <span className="citrus-label">Provider</span>
            {booking.provider ? (
              <p className="font-semibold flex items-center gap-1.5">
                {booking.provider.name}
                {providerInfo?.verified && (
                  <ShieldCheck className="w-4 h-4 text-[#3A9D66]" />
                )}
              </p>
            ) : (
              <p className="text-[#9A9E96]">Unassigned</p>
            )}
          </div>
          <div>
            <span className="citrus-label">Area &amp; Address</span>
            <p className="font-medium">{capitalizeArea(booking.area)}</p>
            <p className="text-xs text-[#30352F]">{booking.address}</p>
          </div>
          <div>
            <span className="citrus-label">Amount &amp; Slot</span>
            <p className="font-display font-bold text-lg">{formatPKR(booking.price)}</p>
            <p className="text-xs text-[#30352F]">{formatDateTime(booking.scheduledAt)}</p>
          </div>
        </div>

        {canAdminCancel && (
          <div className="border-t border-[#DADDD3] pt-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <input
              type="text"
              value={cancelNote}
              onChange={(e) => setCancelNote(e.target.value)}
              placeholder="Admin cancellation reason (triggers automatic refund if paid)"
              className="citrus-input flex-1"
            />
            <button
              type="button"
              onClick={handleAdminCancel}
              disabled={busy}
              className="inline-flex items-center justify-center gap-1.5 border border-[#D94C4C] bg-[#D94C4C] text-white px-4 py-2.5 font-display text-xs font-bold uppercase tracking-wider shrink-0"
            >
              <XCircle className="w-4 h-4" /> Cancel Booking
            </button>
          </div>
        )}
      </div>

      <BookingTimeline currentStatus={booking.status} history={history} />
    </div>
  );
}
