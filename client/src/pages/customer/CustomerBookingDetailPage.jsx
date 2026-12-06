import { useEffect, useState, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowLeft,
  ShieldCheck,
  Star,
  Wallet,
  Receipt,
  XCircle,
  CheckCircle2,
  MapPin,
  Calendar,
} from "lucide-react";
import { bookingsAPI } from "../../services/endpoints";
import { getErrorMessage } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import { useRealtime } from "../../context/RealtimeContext";
import { reviewSchema } from "../../validations/schemas";
import { BOOKING_STATUS } from "../../utils/constants";
import {
  capitalizeArea,
  formatDateTime,
  formatPKR,
  generateIdempotencyKey,
} from "../../utils/formatters";
import BookingTimeline from "../../components/booking/BookingTimeline";
import StatusBadge from "../../components/common/StatusBadge";
import { ErrorBanner, SkeletonCard } from "../../components/common/Feedback";

export default function CustomerBookingDetailPage() {
  const { id } = useParams();
  const { updateWalletBalance, refreshUser } = useAuth();
  const { lastBookingEvent } = useRealtime() || {};

  const [booking, setBooking] = useState(null);
  const [history, setHistory] = useState([]);
  const [providerInfo, setProviderInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionMsg, setActionMsg] = useState("");
  const [actionError, setActionError] = useState("");
  const [busyAction, setBusyAction] = useState(false);
  const [cancelNote, setCancelNote] = useState("");
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting: submittingReview },
  } = useForm({
    resolver: zodResolver(reviewSchema),
    defaultValues: { rating: 5, comment: "" },
  });

  const currentRating = watch("rating");

  const loadBooking = useCallback(async () => {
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
    loadBooking();
  }, [loadBooking]);

  // Real-time refresh when Socket.IO pushes an update for this booking
  useEffect(() => {
    if (lastBookingEvent && String(lastBookingEvent.id) === String(id)) {
      loadBooking();
    }
  }, [lastBookingEvent, id, loadBooking]);

  const handlePay = async () => {
    if (busyAction || !booking) return;
    setActionError("");
    setActionMsg("");
    setBusyAction(true);

    // Persist idempotency key per booking attempt in sessionStorage so network retries never double-charge
    const storageKey = `sahulat_idem_${booking._id}`;
    let idemKey = sessionStorage.getItem(storageKey);
    if (!idemKey) {
      idemKey = generateIdempotencyKey(booking._id);
      sessionStorage.setItem(storageKey, idemKey);
    }

    try {
      const res = await bookingsAPI.pay(booking._id, idemKey);
      sessionStorage.removeItem(storageKey);
      if (typeof res.data?.balance === "number") {
        updateWalletBalance(res.data.balance);
      }
      const replayed = res.headers?.["idempotent-replay"] === "true";
      setActionMsg(
        replayed
          ? `Payment already recorded (${res.data.payment.receiptNo}).`
          : `Payment successful! Receipt ${res.data.payment.receiptNo} generated.`
      );
      await loadBooking();
    } catch (err) {
      if (err.response?.status === 402) {
        // Server freed the key when balance was insufficient
        sessionStorage.removeItem(storageKey);
      }
      setActionError(getErrorMessage(err));
    } finally {
      setBusyAction(false);
    }
  };

  const handleCancel = async () => {
    if (busyAction || !booking) return;
    setActionError("");
    setActionMsg("");
    setBusyAction(true);
    try {
      await bookingsAPI.updateStatus(booking._id, {
        status: BOOKING_STATUS.CANCELLED,
        note: cancelNote.trim() || "Cancelled by customer",
      });
      setActionMsg(
        booking.paymentStatus === "paid"
          ? "Booking cancelled and wallet refunded automatically."
          : "Booking cancelled."
      );
      await Promise.all([loadBooking(), refreshUser()]);
    } catch (err) {
      setActionError(getErrorMessage(err));
    } finally {
      setBusyAction(false);
    }
  };

  const onSubmitReview = async (values) => {
    setActionError("");
    setActionMsg("");
    try {
      await bookingsAPI.review(booking._id, {
        rating: Number(values.rating),
        comment: values.comment || "",
      });
      setReviewSubmitted(true);
      setActionMsg("Thank you! Your review has been published.");
    } catch (err) {
      if (err.response?.status === 409) {
        setReviewSubmitted(true);
      }
      setActionError(getErrorMessage(err));
    }
  };

  if (loading) return <SkeletonCard rows={6} />;

  if (error || !booking) {
    return (
      <div className="space-y-4">
        <Link to="/customer/bookings" className="btn-ghost">
          <ArrowLeft className="w-4 h-4" /> Back to My Bookings
        </Link>
        <ErrorBanner message={error || "Booking not found"} onRetry={loadBooking} />
      </div>
    );
  }

  const canPay =
    booking.paymentStatus === "unpaid" &&
    booking.status !== BOOKING_STATUS.CANCELLED;

  const canCancel = [BOOKING_STATUS.REQUESTED, BOOKING_STATUS.ACCEPTED].includes(
    booking.status
  );

  const canViewReceipt = ["paid", "refunded"].includes(booking.paymentStatus);

  const canReview =
    booking.status === BOOKING_STATUS.COMPLETED && !!booking.provider && !reviewSubmitted;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/customer/bookings"
          className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#30352F] hover:text-[#171917]"
        >
          <ArrowLeft className="w-4 h-4" /> My Bookings
        </Link>

        {canViewReceipt && (
          <Link
            to={`/customer/bookings/${booking._id}/receipt`}
            className="btn-lime text-xs"
          >
            <Receipt className="w-4 h-4" /> View &amp; Print Receipt
          </Link>
        )}
      </div>

      {/* Main Summary Card */}
      <div className="citrus-card p-6 sm:p-8 shadow-citrus space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-mono text-xs font-bold bg-[#D5FF36] border border-[#171917] px-2.5 py-0.5">
                {booking.trackingNumber}
              </span>
              <span className="text-xs font-semibold uppercase tracking-wider text-[#9A9E96]">
                {booking.category}
              </span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold mt-2">
              {booking.serviceName}
            </h1>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <StatusBadge status={booking.status} />
            <StatusBadge status={booking.paymentStatus} />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 bg-[#F4F3EB] border border-[#DADDD3] p-4 text-sm">
          <div>
            <span className="citrus-label">Scheduled Slot</span>
            <p className="font-medium flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-[#9A9E96]" />
              {formatDateTime(booking.scheduledAt)}
            </p>
          </div>
          <div>
            <span className="citrus-label">Location</span>
            <p className="font-medium flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#9A9E96]" />
              {capitalizeArea(booking.area)}
            </p>
            <p className="text-xs text-[#30352F] mt-0.5">{booking.address}</p>
          </div>
          <div>
            <span className="citrus-label">Assigned Professional</span>
            {booking.provider ? (
              <div>
                <p className="font-semibold flex items-center gap-1.5">
                  {booking.provider.name}
                  {providerInfo?.verified && (
                    <ShieldCheck className="w-4 h-4 text-[#3A9D66]" />
                  )}
                </p>
                {providerInfo?.rating && (
                  <p className="text-xs text-[#30352F]">
                    {providerInfo.rating}★ ({providerInfo.ratingCount} reviews)
                  </p>
                )}
              </div>
            ) : (
              <p className="text-xs text-[#9A9E96]">Broadcasting to verified pros</p>
            )}
          </div>
          <div>
            <span className="citrus-label">Booking Amount</span>
            <p className="font-display text-xl font-bold text-[#171917]">
              {formatPKR(booking.price)}
            </p>
          </div>
        </div>

        {booking.notes && (
          <div className="border-t border-[#DADDD3] pt-4 text-sm">
            <span className="citrus-label">Customer Notes</span>
            <p className="text-[#30352F]">{booking.notes}</p>
          </div>
        )}

        {actionMsg && (
          <div className="border border-[#3A9D66] bg-[#3A9D66]/10 px-4 py-3 text-sm text-[#226e44] flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{actionMsg}</span>
          </div>
        )}

        <ErrorBanner message={actionError} />

        {/* Customer Actions */}
        {(canPay || canCancel) && (
          <div className="border-t border-[#DADDD3] pt-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            {canPay && (
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={handlePay}
                  disabled={busyAction}
                  className="btn-lime"
                >
                  <Wallet className="w-4 h-4" />
                  {busyAction ? "Processing Payment..." : `Pay ${formatPKR(booking.price)} via Wallet`}
                </button>
                <p className="text-[11px] text-[#9A9E96]">
                  Protected by Idempotency-Key. Need balance?{" "}
                  <Link to="/customer/wallet" className="underline text-[#171917] font-semibold">
                    Top up wallet
                  </Link>
                </p>
              </div>
            )}

            {canCancel && (
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                <input
                  type="text"
                  value={cancelNote}
                  onChange={(e) => setCancelNote(e.target.value)}
                  placeholder="Cancellation reason (optional)"
                  className="citrus-input sm:w-56"
                />
                <button
                  type="button"
                  onClick={handleCancel}
                  disabled={busyAction}
                  className="inline-flex items-center justify-center gap-1.5 border border-[#D94C4C] text-[#9e2727] hover:bg-[#D94C4C] hover:text-white px-4 py-2.5 font-display text-xs font-bold uppercase tracking-wider transition disabled:opacity-50"
                >
                  <XCircle className="w-4 h-4" /> Cancel Booking
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Live Timeline */}
      <BookingTimeline currentStatus={booking.status} history={history} />

      {/* Review Submission for Completed Bookings */}
      {canReview && (
        <div className="citrus-card p-6 space-y-4">
          <h2 className="font-display text-xl font-bold uppercase">
            Rate Your Specialist
          </h2>
          <form onSubmit={handleSubmitReview} className="space-y-4">
            <div>
              <span className="citrus-label">Star Rating</span>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setValue("rating", star, { shouldValidate: true })}
                    className={`p-2 border transition ${
                      currentRating >= star
                        ? "bg-[#D5FF36] border-[#171917]"
                        : "bg-white border-[#DADDD3]"
                    }`}
                    aria-label={`Rate ${star} stars`}
                  >
                    <Star
                      className={`w-5 h-5 ${
                        currentRating >= star
                          ? "fill-[#171917] text-[#171917]"
                          : "text-[#9A9E96]"
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="citrus-label">Review Comment (Optional)</label>
              <textarea
                rows={3}
                placeholder="Share how punctual, clean, and helpful the service was..."
                className="citrus-input"
                {...register("comment")}
              />
              {errors.comment && (
                <p className="mt-1 text-xs text-[#D94C4C]">{errors.comment.message}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={submittingReview}
              className="btn-dark"
            >
              {submittingReview ? "Submitting..." : "Submit Review"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
