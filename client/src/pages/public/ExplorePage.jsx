import { useEffect, useState, useCallback } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Search, SlidersHorizontal, Lock, ArrowUpRight } from "lucide-react";
import { servicesAPI, providersAPI } from "../../services/endpoints";
import { getErrorMessage } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import { CATEGORIES, POPULAR_AREAS } from "../../utils/constants";
import ServiceCard from "../../components/cards/ServiceCard";
import ProviderCard from "../../components/cards/ProviderCard";
import Pagination from "../../components/common/Pagination";
import { EmptyState, ErrorBanner, SkeletonCard } from "../../components/common/Feedback";

export default function ExplorePage() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const [tab, setTab] = useState(searchParams.get("tab") || "services");
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [category, setCategory] = useState(searchParams.get("category") || "");
  const [area, setArea] = useState(searchParams.get("area") || "");
  const [maxPrice, setMaxPrice] = useState("");
  const [sort, setSort] = useState("name");
  const [page, setPage] = useState(1);

  const [services, setServices] = useState([]);
  const [servicePagination, setServicePagination] = useState(null);
  const [providers, setProviders] = useState([]);
  const [providerPagination, setProviderPagination] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchDiscovery = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError("");
    try {
      if (tab === "services") {
        const params = { page, limit: 12, sort };
        if (search.trim()) params.search = search.trim();
        if (category) params.category = category;
        const { data } = await servicesAPI.list(params);
        let list = data.data || [];
        if (maxPrice && !Number.isNaN(Number(maxPrice))) {
          list = list.filter((s) => s.basePrice <= Number(maxPrice));
        }
        setServices(list);
        setServicePagination(data.pagination);
      } else {
        const params = { page, limit: 12, sort: sort === "name" ? "-ratingCount" : sort };
        if (category) params.category = category;
        if (area) params.area = area;
        const { data } = await providersAPI.list(params);
        let list = data.data || [];
        if (search.trim()) {
          const q = search.trim().toLowerCase();
          list = list.filter(
            (p) =>
              p.user?.name?.toLowerCase().includes(q) ||
              p.bio?.toLowerCase().includes(q) ||
              (p.areas || []).some((a) => a.includes(q))
          );
        }
        setProviders(list);
        setProviderPagination(data.pagination);
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [user, tab, page, sort, search, category, area, maxPrice]);

  useEffect(() => {
    fetchDiscovery();
  }, [fetchDiscovery]);

  const switchTab = (nextTab) => {
    setTab(nextTab);
    setPage(1);
    setSort(nextTab === "services" ? "name" : "-ratingCount");
    const next = new URLSearchParams(searchParams);
    next.set("tab", nextTab);
    setSearchParams(next);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#DADDD3]">
        <div>
          <span className="section-kicker">
            <span className="w-2 h-2 bg-[#D5FF36] border border-[#171917]" /> Service Marketplace
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold uppercase mt-2">
            Explore Services &amp; Specialists
          </h1>
        </div>

        <div className="inline-flex border border-[#171917] bg-white p-1">
          <button
            type="button"
            onClick={() => switchTab("services")}
            className={`px-4 py-2 font-display text-xs font-bold uppercase tracking-wider transition ${
              tab === "services"
                ? "bg-[#D5FF36] text-[#171917] border border-[#171917]"
                : "text-[#30352F] hover:text-[#171917]"
            }`}
          >
            Services
          </button>
          <button
            type="button"
            onClick={() => switchTab("providers")}
            className={`px-4 py-2 font-display text-xs font-bold uppercase tracking-wider transition ${
              tab === "providers"
                ? "bg-[#D5FF36] text-[#171917] border border-[#171917]"
                : "text-[#30352F] hover:text-[#171917]"
            }`}
          >
            Verified Providers
          </button>
        </div>
      </div>

      {/* Category Quick Filter Strip */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => {
            setCategory("");
            setPage(1);
          }}
          className={`px-3.5 py-1.5 text-xs font-display font-bold uppercase tracking-wider border transition ${
            category === ""
              ? "bg-[#171917] text-[#D5FF36] border-[#171917]"
              : "bg-white text-[#30352F] border-[#DADDD3] hover:border-[#171917]"
          }`}
        >
          All Categories
        </button>
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => {
              setCategory(c.id);
              setPage(1);
            }}
            className={`px-3.5 py-1.5 text-xs font-display font-bold uppercase tracking-wider border transition ${
              category === c.id
                ? "bg-[#D5FF36] text-[#171917] border-[#171917]"
                : "bg-white text-[#30352F] border-[#DADDD3] hover:border-[#171917]"
            }`}
          >
            {c.number} / {c.label}
          </button>
        ))}
      </div>

      {!user ? (
        <div className="border border-[#171917] bg-white p-8 shadow-citrus flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-2 bg-[#D5FF36] border border-[#171917] px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider">
              <Lock className="w-3.5 h-3.5" /> Sign In Required for Live Directory
            </div>
            <h2 className="font-display text-2xl font-bold uppercase">
              Unlock Live Services &amp; Verified Providers
            </h2>
            <p className="text-sm text-[#30352F]">
              The Sahulat backend protects live service pricing and verified provider rosters behind authenticated sessions. Sign in or create a free customer account to browse and book.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link to="/login" className="btn-outline">
              Sign In
            </Link>
            <Link to="/signup" className="btn-lime">
              Get Started <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      ) : (
        <>
          {/* Filter Bar */}
          <div className="citrus-card p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end">
            <div className="lg:col-span-4">
              <label className="citrus-label">Search</label>
              <div className="relative">
                <Search className="w-4 h-4 text-[#9A9E96] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  placeholder={
                    tab === "services" ? "Search AC, plumbing, doctor..." : "Search provider name or skill..."
                  }
                  className="citrus-input pl-9"
                />
              </div>
            </div>

            {tab === "services" ? (
              <div className="lg:col-span-3">
                <label className="citrus-label">Max Price (PKR)</label>
                <input
                  type="number"
                  min={0}
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  placeholder="e.g. 3000"
                  className="citrus-input"
                />
              </div>
            ) : (
              <div className="lg:col-span-3">
                <label className="citrus-label">Area / Neighborhood</label>
                <select
                  value={area}
                  onChange={(e) => {
                    setArea(e.target.value);
                    setPage(1);
                  }}
                  className="citrus-input"
                >
                  <option value="">All Areas</option>
                  {POPULAR_AREAS.map((a) => (
                    <option key={a.value} value={a.value}>
                      {a.label}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="lg:col-span-3">
              <label className="citrus-label">Sort By</label>
              <select
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value);
                  setPage(1);
                }}
                className="citrus-input"
              >
                {tab === "services" ? (
                  <>
                    <option value="name">Name (A–Z)</option>
                    <option value="basePrice">Price: Low to High</option>
                    <option value="-basePrice">Price: High to Low</option>
                    <option value="-createdAt">Newest First</option>
                  </>
                ) : (
                  <>
                    <option value="-ratingCount">Most Reviewed</option>
                    <option value="-createdAt">Newest Verified</option>
                  </>
                )}
              </select>
            </div>

            <div className="lg:col-span-2">
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setCategory("");
                  setArea("");
                  setMaxPrice("");
                  setPage(1);
                }}
                className="btn-outline w-full justify-center py-2.5 text-xs"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" /> Reset
              </button>
            </div>
          </div>

          <ErrorBanner message={error} onRetry={fetchDiscovery} />

          {/* Results */}
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {Array.from({ length: 6 }).map((_, i) => (
                <SkeletonCard key={i} rows={3} />
              ))}
            </div>
          ) : tab === "services" ? (
            services.length > 0 ? (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {services.map((s) => (
                    <ServiceCard key={s._id} service={s} />
                  ))}
                </div>
                <Pagination pagination={servicePagination} onPageChange={setPage} />
              </>
            ) : (
              <EmptyState
                title="No matching services"
                description="Try clearing your price ceiling or switching categories."
              />
            )
          ) : providers.length > 0 ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {providers.map((p) => (
                  <ProviderCard key={p.id} provider={p} />
                ))}
              </div>
              <Pagination pagination={providerPagination} onPageChange={setPage} />
            </>
          ) : (
            <EmptyState
              title="No verified providers match"
              description="Try expanding your area filter or selecting another service category."
            />
          )}
        </>
      )}
    </div>
  );
}
