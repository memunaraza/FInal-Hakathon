import { useEffect, useState, useCallback } from "react";
import { useParams, useLocation, Link } from "react-router-dom";
import {
  ShieldCheck,
  Star,
  MapPin,
  Briefcase,
  ArrowLeft,
  ArrowUpRight,
  MessageSquareQuote,
} from "lucide-react";
import { providersAPI } from "../../services/endpoints";
import { getErrorMessage } from "../../services/api";
import { capitalizeArea, formatDate } from "../../utils/formatters";
import { CATEGORY_MAP } from "../../utils/constants";
import Pagination from "../../components/common/Pagination";
import { EmptyState, ErrorBanner, SkeletonCard } from "../../components/common/Feedback";

export default function ProviderDetailPage() {
  const { id } = useParams();
  const { state } = useLocation();
  const [provider, setProvider] = useState(state?.provider || null);
  const [reviews, setReviews] = useState([]);
  const [summary, setSummary] = useState(null);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [revRes, listRes] = await Promise.all([
        providersAPI.reviews(id, { page, limit: 8 }),
        provider ? Promise.resolve(null) : providersAPI.list({ limit: 50 }),
      ]);
      setReviews(revRes.data?.data || []);
      setSummary(revRes.data?.summary || null);
      setPagination(revRes.data?.pagination || null);

      if (!provider && listRes?.data?.data) {
        const found = listRes.data.data.find((p) => String(p.id) === String(id));
        if (found) setProvider(found);
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [id, page, provider]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const name = provider?.user?.name || "Verified Sahulat Professional";

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <Link
        to="/explore?tab=providers"
        className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#30352F] hover:text-[#171917]"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Specialists
      </Link>

      <ErrorBanner message={error} onRetry={loadData} />

      {loading && !provider ? (
        <SkeletonCard rows={5} />
      ) : (
        <>
          <div className="citrus-card p-6 sm:p-8 shadow-citrus space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6">
              <div className="flex items-start gap-4">
                <div className="w-16 h-16 bg-[#171917] text-[#D5FF36] font-display text-2xl font-bold flex items-center justify-center shrink-0">
                  {name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")
                    .slice(0, 2)
                    .toUpperCase()}
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#171917]">
                      {name}
                    </h1>
                    {(provider?.verified ?? true) && (
                      <span className="inline-flex items-center gap-1 bg-[#D5FF36] border border-[#171917] px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider">
                        <ShieldCheck className="w-3.5 h-3.5" /> Verified
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-4 mt-2 text-xs text-[#30352F]">
                    <span className="inline-flex items-center gap-1 font-semibold">
                      <Star className="w-4 h-4 fill-[#E7A93B] text-[#E7A93B]" />
                      {summary?.rating ?? provider?.rating ?? "New"}{" "}
                      <span className="text-[#9A9E96]">
                        ({summary?.ratingCount ?? provider?.ratingCount ?? 0} reviews)
                      </span>
                    </span>
                    {provider && (
                      <span className="inline-flex items-center gap-1">
                        <Briefcase className="w-4 h-4 text-[#9A9E96]" />
                        {provider.experienceYears} years experience
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <Link to="/book" className="btn-lime shrink-0">
                Book a Service <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>

            {provider?.bio && (
              <p className="text-sm text-[#30352F] leading-relaxed border-t border-[#DADDD3] pt-4">
                {provider.bio}
              </p>
            )}

            {provider && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="border border-[#DADDD3] bg-[#F4F3EB]/60 p-4">
                  <span className="citrus-label">Service Categories</span>
                  <div className="flex flex-wrap gap-1.5 mt-1">
                    {(provider.categories || []).map((c) => (
                      <span
                        key={c}
                        className="bg-[#171917] text-[#D5FF36] px-2.5 py-1 text-[11px] font-mono uppercase tracking-wider"
                      >
                        {CATEGORY_MAP[c]?.label || c}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="border border-[#DADDD3] bg-[#F4F3EB]/60 p-4">
                  <span className="citrus-label">Active Service Areas</span>
                  <div className="flex flex-wrap gap-1.5 mt-1">
                    {(provider.areas || []).map((a) => (
                      <span
                        key={a}
                        className="inline-flex items-center gap-1 bg-white border border-[#DADDD3] px-2.5 py-1 text-xs font-medium text-[#171917]"
                      >
                        <MapPin className="w-3 h-3 text-[#9A9E96]" />
                        {capitalizeArea(a)}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Reviews */}
          <div className="space-y-4">
            <h2 className="font-display text-xl font-bold uppercase">
              Customer Feedback ({summary?.ratingCount ?? reviews.length})
            </h2>

            {loading ? (
              <SkeletonCard rows={3} />
            ) : reviews.length > 0 ? (
              <div className="space-y-3">
                {reviews.map((rev) => (
                  <div key={rev._id} className="citrus-card p-5 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`w-4 h-4 ${
                              i < rev.rating
                                ? "fill-[#E7A93B] text-[#E7A93B]"
                                : "text-[#DADDD3]"
                            }`}
                          />
                        ))}
                        <span className="ml-2 font-mono text-xs font-bold text-[#171917]">
                          {rev.rating}/5
                        </span>
                      </div>
                      <span className="font-mono text-[11px] text-[#9A9E96]">
                        {formatDate(rev.createdAt)}
                      </span>
                    </div>
                    {rev.comment && (
                      <p className="text-sm text-[#30352F] leading-relaxed">
                        &ldquo;{rev.comment}&rdquo;
                      </p>
                    )}
                  </div>
                ))}
                <Pagination pagination={pagination} onPageChange={setPage} />
              </div>
            ) : (
              <EmptyState
                icon={MessageSquareQuote}
                title="No reviews yet"
                description="Reviews from completed customer bookings will appear here."
              />
            )}
          </div>
        </>
      )}
    </div>
  );
}
