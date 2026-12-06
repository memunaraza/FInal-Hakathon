import { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Search, MapPin, Calendar, QrCode } from "lucide-react";
import { publicAPI } from "../../services/endpoints";
import { getErrorMessage } from "../../services/api";
import { capitalizeArea, formatDateTime } from "../../utils/formatters";
import BookingTimeline from "../../components/booking/BookingTimeline";
import StatusBadge from "../../components/common/StatusBadge";
import { ErrorBanner, SkeletonCard } from "../../components/common/Feedback";

export default function TrackOrderPage() {
  const { trackingNumber: paramCode } = useParams();
  const navigate = useNavigate();

  const [inputCode, setInputCode] = useState(paramCode || "");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const lookup = useCallback(async (code) => {
    if (!code) return;
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const { data } = await publicAPI.track(code.trim().toUpperCase());
      setResult(data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (paramCode) {
      setInputCode(paramCode);
      lookup(paramCode);
    }
  }, [paramCode, lookup]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleaned = inputCode.trim().toUpperCase();
    if (!cleaned) return;
    navigate(`/track/${encodeURIComponent(cleaned)}`);
  };

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="bg-[#171917] text-[#F4F3EB] border border-[#171917] p-6 sm:p-8 shadow-citrus-lime space-y-5">
        <div className="flex items-center gap-2 text-[#D5FF36] font-mono text-xs uppercase tracking-[0.16em]">
          <QrCode className="w-4 h-4" /> Public Booking Tracker
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold uppercase">
          Track Your Sahulat Service
        </h1>
        <p className="text-sm text-[#9A9E96] max-w-xl">
          Enter your booking tracking number (format <span className="font-mono text-[#F4F3EB]">SH-2026-0001</span>) to inspect live status progress. No personal address or payment details are exposed publicly.
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#9A9E96] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={inputCode}
              onChange={(e) => setInputCode(e.target.value)}
              placeholder="SH-2026-0001"
              className="citrus-input pl-10 font-mono uppercase"
              required
            />
          </div>
          <button type="submit" className="btn-lime shrink-0">
            Track Order
          </button>
        </form>
      </div>

      <ErrorBanner message={error} />

      {loading && <SkeletonCard rows={4} />}

      {result && (
        <div className="space-y-6">
          <div className="citrus-card p-6 flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2.5 flex-wrap">
                <span className="font-mono text-sm font-bold bg-[#D5FF36] border border-[#171917] px-2.5 py-0.5">
                  {result.trackingNumber}
                </span>
                <span className="text-xs font-semibold uppercase tracking-wider text-[#9A9E96]">
                  {result.category}
                </span>
              </div>
              <h2 className="font-display text-2xl font-bold text-[#171917]">
                {result.service}
              </h2>
              <div className="flex flex-wrap gap-4 text-xs text-[#30352F] pt-1">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#9A9E96]" />
                  {capitalizeArea(result.area)}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#9A9E96]" />
                  {formatDateTime(result.scheduledAt)}
                </span>
              </div>
            </div>

            <StatusBadge status={result.status} />
          </div>

          <BookingTimeline currentStatus={result.status} history={result.history || []} />
        </div>
      )}
    </div>
  );
}
