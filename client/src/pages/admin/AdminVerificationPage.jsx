import { useEffect, useState, useCallback } from "react";
import {
  ShieldCheck,
  XCircle,
  ExternalLink,
  FileText,
  CheckCircle2,
} from "lucide-react";
import { adminAPI } from "../../services/endpoints";
import { getErrorMessage } from "../../services/api";
import { useRealtime } from "../../context/RealtimeContext";
import { capitalizeArea } from "../../utils/formatters";
import StatusBadge from "../../components/common/StatusBadge";
import Pagination from "../../components/common/Pagination";
import { EmptyState, ErrorBanner, SkeletonCard } from "../../components/common/Feedback";

export default function AdminVerificationPage() {
  const { lastApplicationEvent } = useRealtime() || {};
  const [statusFilter, setStatusFilter] = useState("pending");
  const [page, setPage] = useState(1);
  const [providers, setProviders] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");

  const [rejectingId, setRejectingId] = useState(null);
  const [rejectReason, setRejectReason] = useState("");
  const [busyId, setBusyId] = useState(null);

  const loadApplications = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = { page, limit: 10 };
      if (statusFilter) params.status = statusFilter;
      const { data } = await adminAPI.providers(params);
      setProviders(data.data || []);
      setPagination(data.pagination);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter]);

  useEffect(() => {
    loadApplications();
  }, [loadApplications, lastApplicationEvent]);

  const handleVerify = async (id) => {
    setBusyId(id);
    setError("");
    setFeedback("");
    try {
      await adminAPI.verifyProvider(id);
      setFeedback("Provider verified successfully.");
      await loadApplications();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  const handleReject = async (id) => {
    if (rejectReason.trim().length < 3) {
      setError("Please provide a rejection reason (min 3 characters).");
      return;
    }
    setBusyId(id);
    setError("");
    setFeedback("");
    try {
      await adminAPI.rejectProvider(id, rejectReason.trim());
      setRejectingId(null);
      setRejectReason("");
      setFeedback("Provider application rejected.");
      await loadApplications();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="pb-5 border-b border-[#DADDD3]">
        <span className="section-kicker">Provider KYC Queue</span>
        <h1 className="font-display text-3xl font-bold uppercase mt-1">
          Provider Verification
        </h1>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {[
          { id: "pending", label: "Pending" },
          { id: "verified", label: "Verified" },
          { id: "rejected", label: "Rejected" },
          { id: "", label: "All" },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              setStatusFilter(tab.id);
              setPage(1);
            }}
            className={`px-3.5 py-1.5 text-xs font-display font-bold uppercase border ${
              statusFilter === tab.id
                ? "bg-[#D5FF36] text-[#171917] border-[#171917]"
                : "bg-white text-[#30352F] border-[#DADDD3]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <ErrorBanner message={error} onRetry={loadApplications} />

      {feedback && (
        <div className="border border-[#3A9D66] bg-[#3A9D66]/10 px-4 py-3 text-sm text-[#226e44] flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {loading ? (
        <SkeletonCard rows={4} />
      ) : providers.length > 0 ? (
        <div className="space-y-4">
          {providers.map((p) => (
            <div key={p.id} className="citrus-card p-6 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <h2 className="font-display text-xl font-bold">
                      {p.user?.name || "Applicant"}
                    </h2>
                    <StatusBadge status={p.status} />
                  </div>
                  <p className="text-xs text-[#30352F] mt-0.5">{p.user?.email}</p>
                </div>

                {p.status !== "verified" && (
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => handleVerify(p.id)}
                      disabled={busyId === p.id}
                      className="btn-lime px-4 py-2 text-xs"
                    >
                      <ShieldCheck className="w-4 h-4" />
                      {busyId === p.id ? "Working..." : "Approve & Verify"}
                    </button>
                    {p.status !== "rejected" && (
                      <button
                        type="button"
                        onClick={() => {
                          setRejectingId(rejectingId === p.id ? null : p.id);
                          setRejectReason("");
                        }}
                        className="inline-flex items-center gap-1.5 border border-[#D94C4C] text-[#9e2727] hover:bg-[#D94C4C] hover:text-white px-4 py-2 font-display text-xs font-bold uppercase tracking-wider transition"
                      >
                        <XCircle className="w-4 h-4" /> Reject
                      </button>
                    )}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-[#F4F3EB] border border-[#DADDD3] p-4 text-xs">
                <div>
                  <span className="citrus-label">Categories</span>
                  <p className="font-bold uppercase">{(p.categories || []).join(", ")}</p>
                </div>
                <div>
                  <span className="citrus-label">Service Areas</span>
                  <p className="font-medium">
                    {(p.areas || []).map(capitalizeArea).join(", ")}
                  </p>
                </div>
                <div>
                  <span className="citrus-label">Experience</span>
                  <p className="font-medium">{p.experienceYears} years</p>
                </div>
              </div>

              {p.bio && <p className="text-sm text-[#30352F]">{p.bio}</p>}

              {p.rejectionReason && (
                <p className="text-xs text-[#9e2727] bg-[#D94C4C]/10 border border-[#D94C4C] p-3">
                  Rejection Reason: {p.rejectionReason}
                </p>
              )}

              <div>
                <span className="citrus-label">Submitted Documents (Signed Cloudinary URLs)</span>
                {p.documents?.length > 0 ? (
                  <div className="flex flex-wrap gap-2 mt-1">
                    {p.documents.map((doc) => (
                      <a
                        key={doc.id || doc.url}
                        href={doc.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 border border-[#171917] bg-white hover:bg-[#D5FF36] px-3 py-1.5 text-xs font-medium transition"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>{doc.label || "View Document"}</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-[#9A9E96]">
                    No documents uploaded yet. (Verification requires at least one document.)
                  </p>
                )}
              </div>

              {rejectingId === p.id && (
                <div className="border-t border-[#DADDD3] pt-4 flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={rejectReason}
                    onChange={(e) => setRejectReason(e.target.value)}
                    placeholder="Enter clear rejection reason for the provider..."
                    className="citrus-input flex-1"
                  />
                  <button
                    type="button"
                    onClick={() => handleReject(p.id)}
                    disabled={busyId === p.id}
                    className="bg-[#D94C4C] text-white px-4 py-2 font-display text-xs font-bold uppercase tracking-wider shrink-0"
                  >
                    Confirm Rejection
                  </button>
                </div>
              )}
            </div>
          ))}
          <Pagination pagination={pagination} onPageChange={setPage} />
        </div>
      ) : (
        <EmptyState
          icon={ShieldCheck}
          title="No applications in this queue"
          description="Provider applications matching this filter will appear here."
        />
      )}
    </div>
  );
}
