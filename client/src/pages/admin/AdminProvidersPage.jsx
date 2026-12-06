import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { ShieldCheck, Search } from "lucide-react";
import { adminAPI } from "../../services/endpoints";
import { getErrorMessage } from "../../services/api";
import { capitalizeArea } from "../../utils/formatters";
import StatusBadge from "../../components/common/StatusBadge";
import Pagination from "../../components/common/Pagination";
import { EmptyState, ErrorBanner, SkeletonTable } from "../../components/common/Feedback";

export default function AdminProvidersPage() {
  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [providers, setProviders] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadProviders = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = { page, limit: 15 };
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
    loadProviders();
  }, [loadProviders]);

  const visible = search.trim()
    ? providers.filter((p) => {
        const q = search.trim().toLowerCase();
        return (
          p.user?.name?.toLowerCase().includes(q) ||
          p.user?.email?.toLowerCase().includes(q) ||
          (p.areas || []).some((a) => a.includes(q))
        );
      })
    : providers;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 pb-5 border-b border-[#DADDD3]">
        <div>
          <span className="section-kicker">Provider Roster</span>
          <h1 className="font-display text-3xl font-bold uppercase mt-1">
            Providers Directory
          </h1>
        </div>
        <Link to="/admin/verification" className="btn-lime text-xs">
          <ShieldCheck className="w-4 h-4" /> Verification Queue
        </Link>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: "", label: "All" },
            { id: "verified", label: "Verified" },
            { id: "pending", label: "Pending" },
            { id: "rejected", label: "Rejected" },
          ].map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                setStatusFilter(s.id);
                setPage(1);
              }}
              className={`px-3 py-1.5 text-xs font-display font-bold uppercase border ${
                statusFilter === s.id
                  ? "bg-[#171917] text-[#D5FF36] border-[#171917]"
                  : "bg-white border-[#DADDD3]"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-[#9A9E96] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter name, email, or area..."
            className="citrus-input pl-10"
          />
        </div>
      </div>

      <ErrorBanner message={error} onRetry={loadProviders} />

      {loading ? (
        <SkeletonTable rows={5} />
      ) : visible.length > 0 ? (
        <div className="citrus-card overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#DADDD3] bg-[#F4F3EB] text-[11px] font-semibold uppercase tracking-wider text-[#30352F]">
                <th className="py-3 px-4">Provider</th>
                <th className="py-3 px-4">Categories</th>
                <th className="py-3 px-4">Areas</th>
                <th className="py-3 px-4">Experience</th>
                <th className="py-3 px-4">Rating</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DADDD3]">
              {visible.map((p) => (
                <tr key={p.id} className="hover:bg-[#F4F3EB]/50">
                  <td className="py-3 px-4">
                    <p className="font-display font-bold">{p.user?.name}</p>
                    <p className="text-xs text-[#9A9E96]">{p.user?.email}</p>
                  </td>
                  <td className="py-3 px-4 font-mono text-xs uppercase">
                    {(p.categories || []).join(", ")}
                  </td>
                  <td className="py-3 px-4 text-xs text-[#30352F]">
                    {(p.areas || []).map(capitalizeArea).join(", ")}
                  </td>
                  <td className="py-3 px-4 font-mono text-xs">
                    {p.experienceYears} yrs
                  </td>
                  <td className="py-3 px-4 font-mono text-xs">
                    {p.rating ? `${p.rating}★ (${p.ratingCount})` : "—"}
                  </td>
                  <td className="py-3 px-4">
                    <StatusBadge status={p.status} />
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
          title="No providers found"
          description="No provider profiles match the active filter."
        />
      )}
    </div>
  );
}
