import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import {
  Briefcase,
  Clock,
  CheckCircle2,
  ShieldAlert,
  ShieldCheck,
  Banknote,
  ArrowUpRight,
  Radio,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useRealtime } from "../../context/RealtimeContext";
import { bookingsAPI, providersAPI } from "../../services/endpoints";
import { getErrorMessage } from "../../services/api";
import { BOOKING_STATUS } from "../../utils/constants";
import { formatPKR } from "../../utils/formatters";
import StatCard from "../../components/dashboard/StatCard";
import BookingCard from "../../components/cards/BookingCard";
import StatusBadge from "../../components/common/StatusBadge";
import { ErrorBanner, SkeletonCard } from "../../components/common/Feedback";

export default function ProviderOverviewPage() {
  const { user } = useAuth();
  const { lastBookingEvent, lastJobEvent } = useRealtime() || {};

  const [profile, setProfile] = useState(null);
  const [notApplied, setNotApplied] = useState(false);
  const [assignedJobs, setAssignedJobs] = useState([]);
  const [availableJobs, setAvailableJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      let prof = null;
      try {
        const pRes = await providersAPI.me();
        prof = pRes.data.profile;
        setProfile(prof);
        setNotApplied(false);
      } catch (pErr) {
        if (pErr.response?.status === 404) {
          setNotApplied(true);
          setProfile(null);
        } else {
          throw pErr;
        }
      }

      const myRes = await bookingsAPI.list({ limit: 50 });
      setAssignedJobs(myRes.data?.data || []);

      if (prof?.status === "verified") {
        const availRes = await bookingsAPI.list({ scope: "available", limit: 20 });
        setAvailableJobs(availRes.data?.data || []);
      } else {
        setAvailableJobs([]);
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData, lastBookingEvent, lastJobEvent]);

  const activeJobs = assignedJobs.filter((b) =>
    [BOOKING_STATUS.ACCEPTED, BOOKING_STATUS.ON_THE_WAY, BOOKING_STATUS.IN_PROGRESS].includes(
      b.status
    )
  );
  const completedJobs = assignedJobs.filter((b) => b.status === BOOKING_STATUS.COMPLETED);
  const totalEarnings = completedJobs.reduce((acc, b) => acc + (b.price || 0), 0);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#DADDD3]">
        <div>
          <span className="section-kicker">Provider Operations</span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold uppercase mt-1">
            {user?.name}
          </h1>
          <div className="mt-2 flex items-center gap-2">
            {profile ? (
              <StatusBadge status={profile.status} />
            ) : notApplied ? (
              <StatusBadge status="pending" />
            ) : null}
            {profile?.rating && (
              <span className="text-xs font-mono font-bold text-[#30352F]">
                {profile.rating}★ ({profile.ratingCount} reviews)
              </span>
            )}
          </div>
        </div>

        <Link to="/provider/incoming" className="btn-lime shrink-0">
          <Radio className="w-4 h-4" /> Open Job Feed ({availableJobs.length})
        </Link>
      </div>

      {/* Verification Callout */}
      {(notApplied || profile?.status !== "verified") && !loading && (
        <div
          className={`border p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
            profile?.status === "rejected"
              ? "border-[#D94C4C] bg-[#D94C4C]/10"
              : "border-[#171917] bg-[#D5FF36]/30"
          }`}
        >
          <div className="flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-[#171917] shrink-0 mt-0.5" />
            <div>
              <h3 className="font-display text-base font-bold uppercase">
                {notApplied
                  ? "Complete Your Verification Application"
                  : profile?.status === "rejected"
                  ? "Verification Rejected — Resubmission Required"
                  : "Verification Pending Admin Review"}
              </h3>
              <p className="text-sm text-[#30352F] mt-0.5">
                {notApplied
                  ? "Upload your CNIC and trade certificates to start claiming jobs in your area."
                  : profile?.status === "rejected"
                  ? `Reason: ${profile.rejectionReason}`
                  : "Your documents are queued for Sahulat Admin approval. Once verified, incoming jobs will unlock automatically."}
              </p>
            </div>
          </div>
          <Link to="/provider/verification" className="btn-dark text-xs shrink-0">
            {profile?.status === "rejected" ? "Resubmit Documents" : "Verification Status"}
          </Link>
        </div>
      )}

      <ErrorBanner message={error} onRetry={loadData} />

      {/* Operational KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          variant="lime"
          label="Open Requests"
          value={availableJobs.length}
          subtext="Matching your areas & skills"
          icon={Radio}
        />
        <StatCard
          variant="dark"
          label="Active Jobs"
          value={activeJobs.length}
          subtext="Accepted / On the way / In Progress"
          icon={Clock}
        />
        <StatCard
          label="Completed Jobs"
          value={completedJobs.length}
          subtext={`${assignedJobs.length} total assigned`}
          icon={CheckCircle2}
        />
        <StatCard
          label="Completed Value"
          value={formatPKR(totalEarnings)}
          subtext="Across completed jobs"
          icon={Banknote}
        />
      </div>

      {/* Active Jobs */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold uppercase flex items-center gap-2">
            <Briefcase className="w-5 h-5" /> Active Assigned Jobs
          </h2>
          <Link
            to="/provider/jobs"
            className="text-xs font-display font-bold uppercase tracking-wider underline"
          >
            All My Jobs <ArrowUpRight className="inline w-3.5 h-3.5" />
          </Link>
        </div>

        {loading ? (
          <SkeletonCard rows={3} />
        ) : activeJobs.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {activeJobs.map((job) => (
              <BookingCard
                key={job._id}
                booking={job}
                detailPath={`/provider/jobs/${job._id}`}
              />
            ))}
          </div>
        ) : (
          <div className="citrus-card p-6 text-sm text-[#30352F] flex items-center justify-between gap-4">
            <span>No active jobs in progress right now.</span>
            {profile?.status === "verified" && (
              <Link to="/provider/incoming" className="btn-lime text-xs">
                <ShieldCheck className="w-4 h-4" /> Claim Open Jobs
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
