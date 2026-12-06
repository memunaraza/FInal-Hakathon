import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import {
  Search,
  MapPin,
  ArrowUpRight,
  ShieldCheck,
  Clock,
  Wallet,
  QrCode,
  Sparkles,
  CheckCircle2,
} from "lucide-react";
import { CATEGORIES, POPULAR_AREAS } from "../../utils/constants";
import { servicesAPI, providersAPI } from "../../services/endpoints";
import { useAuth } from "../../context/AuthContext";
import ServiceCard from "../../components/cards/ServiceCard";
import ProviderCard from "../../components/cards/ProviderCard";

export default function HomePage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const reduceMotion = useReducedMotion();

  const [query, setQuery] = useState("");
  const [area, setArea] = useState("");
  const [trackCode, setTrackCode] = useState("");
  const [services, setServices] = useState([]);
  const [providers, setProviders] = useState([]);
  const [loadingLive, setLoadingLive] = useState(false);

  useEffect(() => {
    if (!user) return;
    let active = true;
    setLoadingLive(true);
    Promise.all([
      servicesAPI.list({ limit: 4 }).catch(() => ({ data: { data: [] } })),
      providersAPI.list({ limit: 3, sort: "-ratingCount" }).catch(() => ({ data: { data: [] } })),
    ])
      .then(([sRes, pRes]) => {
        if (!active) return;
        setServices(sRes.data?.data || []);
        setProviders(pRes.data?.data || []);
      })
      .finally(() => {
        if (active) setLoadingLive(false);
      });
    return () => {
      active = false;
    };
  }, [user]);

  const handleHeroSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set("search", query.trim());
    if (area) params.set("area", area);
    navigate(`/explore?${params.toString()}`);
  };

  const handleQuickTrack = (e) => {
    e.preventDefault();
    if (!trackCode.trim()) return;
    navigate(`/track/${encodeURIComponent(trackCode.trim().toUpperCase())}`);
  };

  return (
    <div>
      {/* HERO SECTION */}
      <section className="bg-[#171917] text-[#F4F3EB] border-b border-[#30352F] overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
            {/* Left: Editorial Copy + Search */}
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="lg:col-span-7 space-y-6"
            >
              <div className="inline-flex items-center gap-2 border border-[#30352F] bg-[#30352F]/40 px-3 py-1 text-[11px] font-mono uppercase tracking-[0.18em] text-[#D5FF36]">
                <span className="w-2 h-2 bg-[#D5FF36]" />
                Pakistan&apos;s Verified Home &amp; Health Network
              </div>

              <h1 className="font-display text-4xl sm:text-6xl lg:text-[64px] font-bold leading-[0.95] tracking-tight uppercase">
                EVERYDAY HELP.
                <br />
                <span className="text-[#D5FF36]">ON YOUR TERMS.</span>
              </h1>

              <p className="text-base sm:text-lg text-[#9A9E96] max-w-xl leading-relaxed">
                Find trusted professionals for your home and health needs. Book services without the hassle — with fixed PKR pricing and live tracking.
              </p>

              {/* Hero Search Interface */}
              <form
                onSubmit={handleHeroSearch}
                className="bg-[#FFFFFF] text-[#171917] p-2 border border-[#171917] shadow-citrus-lime grid grid-cols-1 sm:grid-cols-12 gap-2"
              >
                <div className="sm:col-span-5 flex items-center gap-2 px-3 py-2 border-b sm:border-b-0 sm:border-r border-[#DADDD3]">
                  <Search className="w-4 h-4 text-[#30352F] shrink-0" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="AC repair, doctor visit, plumbing..."
                    className="w-full text-sm bg-transparent outline-none placeholder:text-[#9A9E96]"
                  />
                </div>

                <div className="sm:col-span-4 flex items-center gap-2 px-3 py-2">
                  <MapPin className="w-4 h-4 text-[#30352F] shrink-0" />
                  <select
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    className="w-full text-sm bg-transparent outline-none text-[#171917]"
                    aria-label="Select location"
                  >
                    <option value="">All Service Areas</option>
                    {POPULAR_AREAS.map((a) => (
                      <option key={a.value} value={a.value}>
                        {a.label}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="submit"
                  className="sm:col-span-3 btn-lime w-full justify-center py-3 text-xs"
                >
                  Search <ArrowUpRight className="w-4 h-4" />
                </button>
              </form>

              <div className="flex flex-wrap items-center gap-6 pt-2 text-xs text-[#9A9E96]">
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#D5FF36]" />
                  CNIC-Verified Pros
                </span>
                <span className="flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-[#D5FF36]" />
                  Real-Time Dispatch
                </span>
                <span className="flex items-center gap-1.5">
                  <Wallet className="w-4 h-4 text-[#D5FF36]" />
                  Upfront PKR Rates
                </span>
              </div>
            </motion.div>

            {/* Right: Asymmetrical Photography Composition */}
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.45, delay: 0.08 }}
              className="lg:col-span-5 relative"
            >
              <div className="relative border border-[#30352F] bg-[#30352F] p-2">
                <img
                  src="https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=1000&q=80"
                  alt="Sahulat certified home technician at work"
                  className="w-full h-[360px] sm:h-[420px] object-cover grayscale-[15%] contrast-105"
                />

                {/* Floating Category Labels */}
                <div className="absolute -left-3 top-6 bg-[#D5FF36] text-[#171917] border border-[#171917] px-3 py-1.5 shadow-citrus-sm">
                  <span className="font-mono text-[11px] font-bold uppercase tracking-wider">
                    01 / AC &amp; Electrical
                  </span>
                </div>

                <div className="absolute -right-2 top-24 bg-[#171917] text-[#F4F3EB] border border-[#D5FF36] px-3 py-1.5">
                  <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#D5FF36]">
                    02 / Home Healthcare
                  </span>
                </div>

                <div className="absolute left-4 bottom-4 right-4 bg-[#171917]/95 border border-[#30352F] p-3.5 flex items-center justify-between gap-3">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-widest text-[#D5FF36]">
                      Verified Dispatch
                    </p>
                    <p className="font-display text-sm font-bold text-[#FFFFFF]">
                      Track every visit from Requested to Done
                    </p>
                  </div>
                  <Link
                    to="/track"
                    className="shrink-0 bg-[#D5FF36] text-[#171917] p-2 hover:bg-[#c8f520] transition"
                    aria-label="Track order"
                  >
                    <QrCode className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* SERVICE CATEGORIES */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <span className="section-kicker">
              <span className="w-2 h-2 bg-[#171917]" /> Core Verticals
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold uppercase mt-2">
              Service Categories
            </h2>
          </div>
          <Link to="/explore" className="btn-outline text-xs">
            Explore All Services <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Distinct asymmetrical grid for the 4 backend categories */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
          {CATEGORIES.map((cat, idx) => {
            const colSpan =
              idx === 0 || idx === 3 ? "md:col-span-7" : "md:col-span-5";
            const isDark = idx === 1 || idx === 2;

            return (
              <Link
                key={cat.id}
                to={`/explore?category=${cat.id}`}
                className={`${colSpan} group relative border border-[#171917] overflow-hidden flex flex-col justify-between min-h-[260px] p-6 transition hover:-translate-y-0.5 ${
                  isDark
                    ? "bg-[#171917] text-[#F4F3EB] hover:shadow-citrus-lime"
                    : "bg-[#FFFFFF] text-[#171917] hover:shadow-citrus"
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <span
                    className={`font-display text-5xl font-bold leading-none ${
                      isDark ? "text-[#D5FF36]" : "text-[#171917]"
                    }`}
                  >
                    {cat.number}
                  </span>
                  <span
                    className={`w-10 h-10 border flex items-center justify-center transition group-hover:bg-[#D5FF36] group-hover:text-[#171917] group-hover:border-[#171917] ${
                      isDark ? "border-[#30352F] text-[#F4F3EB]" : "border-[#DADDD3] text-[#171917]"
                    }`}
                  >
                    <ArrowUpRight className="w-4 h-4" />
                  </span>
                </div>

                <div className="mt-8 space-y-2">
                  <h3 className="font-display text-2xl font-bold uppercase">
                    {cat.label}
                  </h3>
                  <p
                    className={`text-sm max-w-md ${
                      isDark ? "text-[#9A9E96]" : "text-[#30352F]"
                    }`}
                  >
                    {cat.tagline}
                  </p>
                  <div className="pt-2 flex flex-wrap gap-1.5">
                    {cat.subServices.map((s) => (
                      <span
                        key={s}
                        className={`text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 border ${
                          isDark
                            ? "border-[#30352F] bg-[#30352F]/50 text-[#F4F3EB]"
                            : "border-[#DADDD3] bg-[#F4F3EB] text-[#171917]"
                        }`}
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* LIVE FEATURED SERVICES & PROVIDERS (Authenticated live data or sign-in invitation) */}
      <section className="bg-[#FFFFFF] border-y border-[#DADDD3] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-14">
          {user ? (
            <>
              <div>
                <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
                  <div>
                    <span className="section-kicker">
                      <Sparkles className="w-3.5 h-3.5" /> Live Backend Catalog
                    </span>
                    <h2 className="font-display text-3xl font-bold uppercase mt-1">
                      Featured Services
                    </h2>
                  </div>
                  <Link to="/explore" className="btn-outline text-xs">
                    View Full Catalog
                  </Link>
                </div>

                {loadingLive ? (
                  <p className="text-sm text-[#9A9E96]">Loading services from Sahulat...</p>
                ) : services.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {services.map((s) => (
                      <ServiceCard key={s._id} service={s} />
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-[#30352F]">No active services found.</p>
                )}
              </div>

              <div>
                <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
                  <div>
                    <span className="section-kicker">
                      <ShieldCheck className="w-3.5 h-3.5" /> Vetted Roster
                    </span>
                    <h2 className="font-display text-3xl font-bold uppercase mt-1">
                      Verified Professionals
                    </h2>
                  </div>
                  <Link to="/explore?tab=providers" className="btn-outline text-xs">
                    Browse Providers
                  </Link>
                </div>

                {providers.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    {providers.map((p) => (
                      <ProviderCard key={p.id} provider={p} />
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-[#30352F]">
                    Verified providers will appear here once approved.
                  </p>
                )}
              </div>
            </>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7 space-y-3">
                <span className="section-kicker">
                  <ShieldCheck className="w-3.5 h-3.5" /> Authenticated Directory
                </span>
                <h2 className="font-display text-3xl font-bold uppercase">
                  Browse Live Rates &amp; Verified Specialists
                </h2>
                <p className="text-sm text-[#30352F] max-w-2xl leading-relaxed">
                  To protect provider privacy and show real-time area availability in Gulshan, DHA, Clifton, and beyond, live service rates and verified specialist rosters unlock immediately upon signing in.
                </p>
              </div>
              <div className="lg:col-span-5 flex flex-wrap lg:justify-end gap-3">
                <Link to="/login" className="btn-outline">
                  Sign In
                </Link>
                <Link to="/signup" className="btn-lime">
                  Create Free Account <ArrowUpRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* HOW SAHULAT WORKS */}
      <section id="how-it-works" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="mb-10">
          <span className="section-kicker">
            <span className="w-2 h-2 bg-[#D5FF36] border border-[#171917]" /> Three Simple Steps
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-bold uppercase mt-2">
            How Sahulat Works
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              step: "01",
              title: "Find a Service",
              desc: "Select from Home, Health, Bills, or Tutoring with transparent server-verified PKR pricing.",
            },
            {
              step: "02",
              title: "Book a Professional",
              desc: "Pick your neighborhood, address, and slot. Verified specialists in your area get notified instantly.",
            },
            {
              step: "03",
              title: "Get the Job Done",
              desc: "Follow live status milestones from On the way to Completed, pay securely via Sahulat Wallet, and download your QR receipt.",
            },
          ].map((item, i) => (
            <div
              key={item.step}
              className={`border border-[#171917] p-7 flex flex-col justify-between gap-6 ${
                i === 1 ? "bg-[#D5FF36] text-[#171917] shadow-citrus" : "bg-white text-[#171917]"
              }`}
            >
              <span className="font-mono text-xs font-bold uppercase tracking-[0.2em] border border-current px-2.5 py-1 self-start">
                {item.step} — STEP
              </span>
              <div>
                <h3 className="font-display text-2xl font-bold uppercase">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed opacity-90">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* WHY SAHULAT + PUBLIC TRACKER */}
      <section className="bg-[#171917] text-[#F4F3EB] py-16 border-y border-[#30352F]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <span className="text-[11px] font-mono uppercase tracking-[0.18em] text-[#D5FF36]">
              Why Sahulat
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold uppercase">
              Built for Trust, Not Guesswork.
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                {
                  title: "CNIC & Document Verification",
                  desc: "Admins review every provider's credentials before they can claim a single booking.",
                },
                {
                  title: "Idempotent Wallet Payments",
                  desc: "Protected against double charges, with automatic full refunds on eligible cancellations.",
                },
                {
                  title: "Append-Only Audit Trail",
                  desc: "Every status change is permanently logged with timestamps and verified actors.",
                },
                {
                  title: "Real-Time Socket Updates",
                  desc: "Instant booking alerts, status pushes, and unread badge sync across sessions.",
                },
              ].map((feat) => (
                <div key={feat.title} className="border border-[#30352F] bg-[#30352F]/25 p-4">
                  <div className="flex items-center gap-2 text-[#D5FF36] mb-1.5">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <h4 className="font-display text-sm font-bold uppercase">
                      {feat.title}
                    </h4>
                  </div>
                  <p className="text-xs text-[#9A9E96] leading-relaxed">{feat.desc}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 bg-[#F4F3EB] text-[#171917] border border-[#D5FF36] p-6 sm:p-8 shadow-citrus-lime">
            <span className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#30352F]">
              Public Tracking Lookup
            </span>
            <h3 className="font-display text-2xl font-bold uppercase mt-1">
              Track Any Booking
            </h3>
            <p className="text-sm text-[#30352F] mt-2">
              Enter your Sahulat tracking ID (e.g. <span className="font-mono font-semibold">SH-2026-0001</span>) to view live progress without signing in.
            </p>
            <form onSubmit={handleQuickTrack} className="mt-5 space-y-3">
              <input
                type="text"
                value={trackCode}
                onChange={(e) => setTrackCode(e.target.value)}
                placeholder="SH-2026-0001"
                className="citrus-input font-mono uppercase"
              />
              <button type="submit" className="btn-dark w-full justify-center">
                Track Status <ArrowUpRight className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* BECOME A PROVIDER CTA */}
      <section className="bg-[#D5FF36] border-b border-[#171917] py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <span className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-[#171917]">
              For Skilled Technicians, Doctors &amp; Tutors
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold uppercase text-[#171917] mt-1">
              Turn Your Skill Into Reliable Daily Jobs.
            </h2>
          </div>
          <Link to="/signup?role=provider" className="btn-dark shrink-0">
            Apply as Provider <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
