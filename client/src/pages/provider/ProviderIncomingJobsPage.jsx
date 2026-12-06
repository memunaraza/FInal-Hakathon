import { useEffect, useState, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Radio, MapPin, Calendar, Check, ShieldAlert } from "lucide-react";
import { bookingsAPI } from "../../services/endpoints";
import { getErrorMessage } from "../../services/api";
import { useRealtime } from "../../context/RealtimeContext";
import { capitalizeArea, formatDateTime, formatPKR } from "../../utils/formatters";
import { EmptyState, ErrorBanner, SkeletonCard } from "../../components/common/Feedback";

export default function ProviderIncomingJobsPage() {
  const { lastJobEvent, lastBookingEvent } = useRealtime() || {};
  const navigate = useNavigate();

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [unverified, setUnverified] = useState(false);
  const [claimingId, setClaimingId] = useState(null);

  const loadAvailable = useCallback(async () => {
    setLoading(true);
    setError("");
    setUnverified(false);
    try {
      const { data } = await bookingsAPI.list({ scope: "available", limit: 30 });
      setJobs(data.data || []);
    } catch (err) {
      if (err.response?.status === 403) {
        setUnverified(true);
      } else {
        setError(getErrorMessage(err));
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAvailable();
  }, [loadAvailable, lastJobEvent, lastBookingEvent]);

  const acceptJob = async (bookingId) => {
    if (claimingId) return;
    setClaimingId(bookingId);
    setError("");
    try {
      await bookingsAPI.updateStatus(bookingId, {
        status: "Accepted",
        note: "Accepted by verified provider",
      });
      navigate(`/provider/jobs/${bookingId}`);
    } catch (err) {
      setError(getErrorMessage(err));
      await loadAvailable();
    } finally {
      setClaimingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 pb-5 border-b border-[#DADDD3]">
        <div>
          <span className="section-kicker">
            <Radio className="w-3.5 h-3.5" /> Live Dispatch Queue
          </span>
          <h1 className="font-display text-3xl font-bold uppercase mt-1">
            Incoming Jobs
          </h1>
          <p className="text-xs text-[#30352F] mt-1">
            First verified specialist to accept claims the job atomically. Street address unlocks after accepting.
          </p>
        </div>

        <button type="button" onClick={loadAvailable} className="btn-outline text-xs">
          Refresh Feed
        </button>
      </div>

      {unverified ? (
        <div className="border border-[#171917] bg-white p-8 shadow-citrus space-y-4">
          <div className="inline-flex items-center gap-2 bg-[#E7A93B]/20 border border-[#E7A93B] px-3 py-1 text-xs font-bold uppercase">
            <ShieldAlert className="w-4 h-4" /> Verification Required
          </div>
          <h2 className="font-display text-2xl font-bold uppercase">
            Only Verified Providers Can View &amp; Accept Open Jobs
          </h2>
          <p className="text-sm text-[#30352F] max-w-xl">
            Submit your CNIC and trade certificates or wait for Sahulat Admin approval to unlock incoming dispatch requests.
          </p>
          <Link to="/provider/verification" className="btn-lime inline-flex text-xs">
            Go to Verification
          </Link>
        </div>
      ) : (
        <>
          <ErrorBanner message={error} onRetry={loadAvailable} />

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <SkeletonCard rows={3} />
              <SkeletonCard rows={3} />
            </div>
          ) : jobs.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {jobs.map((job) => (
                <div
                  key={job._id}
                  className="citrus-card p-5 border-[#171917] shadow-citrus-sm flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold bg-[#D5FF36] border border-[#171917] px-2 py-0.5">
                        {job.trackingNumber}
                      </span>
                      <span className="text-xs font-mono uppercase font-bold text-[#30352F]">
                        {job.category}
                      </span>
                    </div>

                    <h3 className="font-display text-xl font-bold text-[#171917]">
                      {job.serviceName}
                    </h3>

                    <div className="grid grid-cols-2 gap-2 text-xs text-[#30352F] bg-[#F4F3EB] border border-[#DADDD3] p-3">
                      <span className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#9A9E96]" />
                        {capitalizeArea(job.area)}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-[#9A9E96]" />
                        {formatDateTime(job.scheduledAt)}
                      </span>
                    </div>

                    <p className="text-xs text-[#9A9E96]">
                      Customer: {job.customer?.name || "Sahulat Customer"}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#DADDD3] flex items-center justify-between gap-3">
                    <span className="font-display text-xl font-bold">
                      {formatPKR(job.price)}
                    </span>

                    <button
                      type="button"
                      onClick={() => acceptJob(job._id)}
                      disabled={claimingId === job._id}
                      className="btn-lime text-xs"
                    >
                      <Check className="w-4 h-4" />
                      {claimingId === job._id ? "Claiming..." : "Accept Job"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={Radio}
              title="No open requests right now"
              description="New bookings matching your verified categories and areas will appear here in real time."
            />
          )}
        </>
      )}
    </div>
  );
}
