import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { Star, ArrowUpRight, CheckCircle2 } from "lucide-react";
import { bookingsAPI } from "../../services/endpoints";
import { getErrorMessage } from "../../services/api";
import { BOOKING_STATUS } from "../../utils/constants";
import { formatDate } from "../../utils/formatters";
import { EmptyState, ErrorBanner, SkeletonCard } from "../../components/common/Feedback";

export default function CustomerReviewsPage() {
  const [completed, setCompleted] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeId, setActiveId] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState("");
  const [reviewedIds, setReviewedIds] = useState({});

  const loadCompleted = useCallback(async () => {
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
    loadCompleted();
  }, [loadCompleted]);

  const submitReview = async (e, bookingId) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    setFeedbackMsg("");
    try {
      await bookingsAPI.review(bookingId, { rating, comment });
      setReviewedIds((prev) => ({ ...prev, [bookingId]: true }));
      setActiveId(null);
      setComment("");
      setFeedbackMsg("Review submitted successfully.");
    } catch (err) {
      if (err.response?.status === 409) {
        setReviewedIds((prev) => ({ ...prev, [bookingId]: true }));
        setActiveId(null);
      }
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="pb-5 border-b border-[#DADDD3]">
        <span className="section-kicker">Quality Feedback</span>
        <h1 className="font-display text-3xl font-bold uppercase mt-1">
          Reviews for Completed Services
        </h1>
      </div>

      <ErrorBanner message={error} onRetry={loadCompleted} />

      {feedbackMsg && (
        <div className="border border-[#3A9D66] bg-[#3A9D66]/10 px-4 py-3 text-sm text-[#226e44] flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{feedbackMsg}</span>
        </div>
      )}

      {loading ? (
        <SkeletonCard rows={4} />
      ) : completed.length > 0 ? (
        <div className="space-y-4">
          {completed.map((b) => (
            <div key={b._id} className="citrus-card p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="font-mono text-xs font-bold bg-[#F4F3EB] border border-[#DADDD3] px-2 py-0.5">
                    {b.trackingNumber}
                  </span>
                  <h3 className="font-display text-lg font-bold mt-1.5">
                    {b.serviceName}
                  </h3>
                  <p className="text-xs text-[#30352F]">
                    Specialist: <span className="font-semibold">{b.provider?.name || "Assigned Pro"}</span> · Completed {formatDate(b.updatedAt)}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {reviewedIds[b._id] ? (
                    <span className="border border-[#3A9D66] bg-[#3A9D66]/15 text-[#226e44] px-3 py-1 text-xs font-bold uppercase">
                      Reviewed
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveId(activeId === b._id ? null : b._id);
                        setRating(5);
                        setComment("");
                      }}
                      className="btn-lime px-3.5 py-2 text-xs"
                    >
                      <Star className="w-3.5 h-3.5" /> Write Review
                    </button>
                  )}
                  <Link
                    to={`/customer/bookings/${b._id}`}
                    className="btn-outline px-3 py-2 text-xs"
                  >
                    Booking <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>

              {activeId === b._id && (
                <form
                  onSubmit={(e) => submitReview(e, b._id)}
                  className="border-t border-[#DADDD3] pt-4 space-y-3"
                >
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setRating(s)}
                        className={`p-1.5 border ${
                          rating >= s
                            ? "bg-[#D5FF36] border-[#171917]"
                            : "bg-white border-[#DADDD3]"
                        }`}
                      >
                        <Star
                          className={`w-4 h-4 ${
                            rating >= s ? "fill-[#171917]" : "text-[#9A9E96]"
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                  <textarea
                    rows={2}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Share your feedback..."
                    className="citrus-input"
                  />
                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-dark text-xs"
                  >
                    {submitting ? "Submitting..." : "Submit Review"}
                  </button>
                </form>
              )}
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Star}
          title="No completed bookings yet"
          description="Once a service reaches Completed status, you can rate your specialist here."
        />
      )}
    </div>
  );
}
