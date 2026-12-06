import { useEffect, useState, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import {
  ArrowLeft,
  MapPin,
  Calendar,
  User,
  ArrowRight,
  XCircle,
  CheckCircle2,
  Receipt,
} from "lucide-react";
import { bookingsAPI } from "../../services/endpoints";
import { getErrorMessage } from "../../services/api";
import { useRealtime } from "../../context/RealtimeContext";
import { ALLOWED_TRANSITIONS, BOOKING_STATUS } from "../../utils/constants";
import { capitalizeArea, formatDateTime, formatPKR } from "../../utils/formatters";
import BookingTimeline from "../../components/booking/BookingTimeline";
import StatusBadge from "../../components/common/StatusBadge";
import { ErrorBanner, SkeletonCard } from "../../components/common/Feedback";

export default function ProviderJobDetailPage() {
  const { id } = useParams();
  const { lastBookingEvent } = useRealtime() || {};

  const [booking, setBooking] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");

  const loadJob = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await bookingsAPI.getOne(id);
      setBooking(data.booking);
      setHistory(data.history || []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadJob();
  }, [loadJob]);

  useEffect(() => {
    if (lastBookingEvent && String(lastBookingEvent.id) === String(id)) {
      loadJob();
    }
  }, [lastBookingEvent, id, loadJob]);

  const transitionTo = async (nextStatus) => {
    if (busy) return;
    setBusy(true);
    setError("");
    setStatusMsg("");
    try {
      await bookingsAPI.updateStatus(id, {
        status: nextStatus,
        note: note.trim() || `Updated to ${nextStatus}`,
      });
      setNote("");
      setStatusMsg(`Job status updated to "${nextStatus}".`);
      await loadJob();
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
        <Link to="/provider/jobs" className="btn-ghost">
          <ArrowLeft className="w-4 h-4" /> My Jobs
        </Link>
        <ErrorBanner message={error} onRetry={loadJob} />
      </div>
    );
  }

  const possibleMoves = Object.entries(ALLOWED_TRANSITIONS[booking.status] || {})
    .filter(([, roles]) => roles.includes("provider"))
    .map(([target]) => target);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/provider/jobs"
          className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#30352F] hover:text-[#171917]"
        >
          <ArrowLeft className="w-4 h-4" /> My Jobs
        </Link>

        {["paid", "refunded"].includes(booking.paymentStatus) && (
          <Link to={`/provider/jobs/${booking._id}/receipt`} className="btn-outline text-xs">
            <Receipt className="w-4 h-4" /> View Receipt
          </Link>
        )}
      </div>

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
            <p className="font-semibold flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-[#9A9E96]" />
              {booking.customer?.name}
            </p>
          </div>
          <div>
            <span className="citrus-label">Full Address</span>
            <p className="font-medium flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#9A9E96]" />
              {capitalizeArea(booking.area)}
            </p>
            <p className="text-xs text-[#30352F] mt-0.5">{booking.address}</p>
          </div>
          <div>
            <span className="citrus-label">Scheduled Slot</span>
            <p className="font-medium flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-[#9A9E96]" />
              {formatDateTime(booking.scheduledAt)}
            </p>
          </div>
          <div>
            <span className="citrus-label">Job Value</span>
            <p className="font-display text-xl font-bold">
              {formatPKR(booking.price)}
            </p>
          </div>
        </div>

        {booking.notes && (
          <div className="border-t border-[#DADDD3] pt-4 text-sm">
            <span className="citrus-label">Customer Instructions</span>
            <p className="text-[#30352F]">{booking.notes}</p>
          </div>
        )}

        <ErrorBanner message={error} />

        {statusMsg && (
          <div className="border border-[#3A9D66] bg-[#3A9D66]/10 px-4 py-3 text-sm text-[#226e44] flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{statusMsg}</span>
          </div>
        )}

        {/* Authorized Provider Status Controls */}
        {possibleMoves.length > 0 && (
          <div className="border-t border-[#DADDD3] pt-5 space-y-3">
            <label className="citrus-label">Update Job Milestone</label>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Optional field note (e.g. Arriving in 10 mins)"
                className="citrus-input sm:max-w-sm"
              />
              <div className="flex flex-wrap gap-2">
                {possibleMoves.map((target) => {
                  const isCancel = target === BOOKING_STATUS.CANCELLED;
                  return (
                    <button
                      key={target}
                      type="button"
                      onClick={() => transitionTo(target)}
                      disabled={busy}
                      className={
                        isCancel
                          ? "inline-flex items-center gap-1.5 border border-[#D94C4C] text-[#9e2727] hover:bg-[#D94C4C] hover:text-white px-4 py-2.5 font-display text-xs font-bold uppercase tracking-wider transition"
                          : "btn-lime text-xs"
                      }
                    >
                      {isCancel ? (
                        <XCircle className="w-4 h-4" />
                      ) : (
                        <ArrowRight className="w-4 h-4" />
                      )}
                      Mark {target}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      <BookingTimeline currentStatus={booking.status} history={history} />
    </div>
  );
}
