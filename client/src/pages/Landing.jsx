import { useState } from "react";
import { ArrowDown, ArrowRight, BadgeCheck, BookOpen, HeartPulse, House, ShieldCheck, WalletCards, Wrench } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { usePreferences } from "../context/PreferencesContext";
import { Empty, VerifiedBadge } from "../components/ui";
import { CATEGORY_IMAGE, CATEGORY_LABEL, CATEGORIES, homeFor } from "../lib/constants";
import { money } from "../lib/format";
import { useFetch } from "../lib/useFetch";

const CATEGORY_CARDS = [
  { key: "home", Icon: House, title: "Home services", text: "Repairs, cleaning and the everyday things that keep a home running.", image: CATEGORY_IMAGE.home },
  { key: "health", Icon: HeartPulse, title: "Health services", text: "Arrange care and health visits with a little more peace of mind.", image: CATEGORY_IMAGE.health },
  { key: "tutoring", Icon: BookOpen, title: "Tutoring", text: "Find support for learning, right where it works best for you.", image: CATEGORY_IMAGE.tutoring },
  { key: "bills", Icon: WalletCards, title: "Bills & payments", text: "Keep essential payments in one simple service experience.", image: CATEGORY_IMAGE.bills },
];

const STEPS = [
  ["01", "Choose a service", "Browse available services and review the price before requesting."],
  ["02", "Set a time and place", "Share your area, address and the time that suits you."],
  ["03", "Follow your booking", "See each status update and its timestamp in your booking history."],
  ["04", "Pay and keep the receipt", "Use your Sahulat Wallet and find the receipt alongside your booking."],
];

const TRUST = [
  [ShieldCheck, "Verification first", "Only providers approved by an administrator can accept jobs."],
  [BadgeCheck, "A clear record", "Booking changes are recorded with their time and status history."],
  [WalletCards, "Wallet protection", "Payments use idempotency protection and successful payments have receipts."],
];

export default function Landing() {
  const { user } = useAuth();
  const { t, language } = usePreferences();
  const navigate = useNavigate();
  const canBrowse = user?.role === "customer";
  const [category, setCategory] = useState("");
  const [query, setQuery] = useState("");
  const { data: services, loading: servicesLoading } = useFetch(
    canBrowse ? "/services" : null,
    { limit: 4, ...(category ? { category } : {}) },
    canBrowse
  );
  const { data: providers, loading: providersLoading } = useFetch(
    canBrowse ? "/providers" : null,
    { limit: 3, sort: "-ratingCount" },
    canBrowse
  );

  const startSearch = (event) => {
    event.preventDefault();
    const params = new URLSearchParams();
    if (category) params.set("category", category);
    if (query.trim()) params.set("search", query.trim());
    const target = `/services${params.size ? `?${params.toString()}` : ""}`;
    if (canBrowse) navigate(target);
    else if (user) navigate(homeFor(user.role));
    else navigate("/signup", { state: { from: target } });
  };

  const openCategory = (key) => {
    const target = `/services?category=${key}`;
    if (canBrowse) navigate(target);
    else if (user) navigate(homeFor(user.role));
    else navigate("/signup", { state: { from: target } });
  };

  return (
    <div className="space-y-24 pb-10 sm:space-y-32">
      <section className="grid min-h-[600px] overflow-hidden rounded-[26px] border border-line bg-card shadow-2xl lg:grid-cols-[1fr_0.88fr]">
        <div className="relative z-10 flex flex-col justify-center px-6 py-12 sm:px-12 lg:px-14 lg:py-16">
          <div className="mb-7 flex items-center gap-3">
            <span className="h-px w-9 bg-sage" />
            <p className="eyebrow">{t("heroTop")}</p>
          </div>
          <h1 className="max-w-3xl text-5xl font-semibold leading-[1.04] tracking-[-0.055em] sm:text-6xl xl:text-7xl">
            {t("heroFirst")}
            <span className="mt-1 block font-serif font-normal italic text-sage">{t("heroSecond")}</span>
          </h1>
          <p className="mt-6 max-w-xl text-sm leading-7 text-ink/65 sm:text-base" dir={language === "ur" ? "rtl" : undefined}>
            {t("heroDescription")}
          </p>

          <form onSubmit={startSearch} className="mt-8 flex max-w-2xl flex-col gap-2 rounded-2xl border border-line bg-paper p-2 shadow-lg sm:flex-row">
            <label className="sr-only" htmlFor="service-search">{t("searchPlaceholder")}</label>
            <input
              id="service-search"
              className="min-w-0 flex-1 border-0 bg-transparent px-3 py-2.5 text-sm text-ink outline-none placeholder:text-ink/40 focus:ring-0"
              placeholder={t("searchPlaceholder")}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            <label className="sr-only" htmlFor="service-category">Service category</label>
            <select id="service-category" value={category} onChange={(event) => setCategory(event.target.value)} className="min-w-36 border-0 border-l border-line bg-transparent px-3 py-2 text-sm text-ink outline-none focus:ring-0">
              <option value="">All categories</option>
              {CATEGORIES.map((item) => <option key={item} value={item}>{CATEGORY_LABEL[item]}</option>)}
            </select>
            <button type="submit" className="btn btn-sage min-h-11">
              {t("search")} <ArrowRight size={15} aria-hidden="true" />
            </button>
          </form>

          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-ink/50">
            <span className="inline-flex items-center gap-2"><ShieldCheck size={14} className="text-sage" /> Verified providers</span>
            <span className="inline-flex items-center gap-2"><Wrench size={14} className="text-sage" /> Transparent service prices</span>
          </div>
        </div>

        <div className="hero-image relative min-h-[340px] lg:min-h-full">
          <div className="absolute inset-x-5 bottom-5 rounded-2xl border border-white/20 bg-[#080D0D]/80 p-5 text-white backdrop-blur-md sm:inset-x-8 sm:bottom-8 sm:max-w-sm">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#A3F044]">Sahulat, thoughtfully connected</p>
            <p className="mt-2 text-lg font-medium leading-snug">The care you need, with the details you deserve.</p>
            <a href="#how-it-works" className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-white/75 hover:text-white">
              How it works <ArrowDown size={14} aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      <section id="services" className="scroll-mt-28">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="eyebrow mb-3">One considered service experience</p>
            <h2 className="max-w-2xl text-3xl font-semibold sm:text-4xl">
              {t("categoriesTitle")} <span className="font-serif font-normal italic text-sage">{t("categoriesAccent")}</span>
            </h2>
          </div>
          <Link to={canBrowse ? "/services" : user ? homeFor(user.role) : "/signup"} className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sage hover:gap-3">
            {t("browseServices")} <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {CATEGORY_CARDS.map(({ key, Icon, title, text, image }) => (
            <button key={key} type="button" onClick={() => openCategory(key)} className="group relative min-h-64 overflow-hidden rounded-2xl border border-line text-left shadow-sm">
              <img
                src={`https://images.unsplash.com/${image}?auto=format&fit=crop&w=800&q=80`}
                alt=""
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
              />
              <span className="absolute inset-0 bg-gradient-to-t from-[#080D0D] via-[#080D0D]/40 to-transparent" />
              <span className="absolute inset-x-0 bottom-0 p-5 text-white">
                <span className="mb-4 flex h-10 w-10 items-center justify-center border border-white/25 bg-[#111A19]/70 text-[#A3F044]">
                  <Icon size={18} aria-hidden="true" />
                </span>
                <span className="block text-lg font-semibold">{title}</span>
                <span className="mt-1 block text-xs leading-5 text-white/70">{text}</span>
                <span className="mt-4 inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em] text-[#A3F044]">
                  Explore <ArrowRight size={13} aria-hidden="true" />
                </span>
              </span>
            </button>
          ))}
        </div>
      </section>

      {(canBrowse || servicesLoading) && (
        <section>
          <div className="mb-7 flex items-end justify-between gap-4">
            <div>
              <p className="eyebrow mb-2">Available through Sahulat</p>
              <h2 className="text-3xl font-semibold">Services, <span className="font-serif font-normal italic text-sage">selected for you.</span></h2>
            </div>
            <Link to="/services" className="hidden text-xs font-semibold text-sage hover:underline sm:inline">Browse all services →</Link>
          </div>
          {services?.data?.length ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {services.data.map((service) => (
                <Link
                  key={service._id}
                  to={`/services/${service._id}?search=${encodeURIComponent(service.name)}`}
                  state={{ service }}
                  className="card group flex min-h-48 flex-col justify-between transition hover:-translate-y-1 hover:border-sage/50"
                >
                  <div>
                    <p className="eyebrow">{CATEGORY_LABEL[service.category]}</p>
                    <h3 className="mt-2 text-lg font-semibold group-hover:text-sage">{service.name}</h3>
                    <p className="mt-2 line-clamp-2 text-sm leading-6 text-ink/60">{service.description}</p>
                  </div>
                  <p className="mt-5 text-sm font-bold">{money(service.basePrice)}</p>
                </Link>
              ))}
            </div>
          ) : services && <Empty text="No services are available yet." />}
        </section>
      )}

      <section className="grid gap-10 border-y border-line py-14 lg:grid-cols-[0.7fr_1.3fr] lg:py-20">
        <div>
          <p className="eyebrow mb-3" id="how-it-works">A simpler way to get help</p>
          <h2 className="text-3xl font-semibold sm:text-4xl">{t("howTitle")}</h2>
          <p className="mt-4 max-w-sm text-sm leading-7 text-ink/60">
            From your first request to the receipt, the important information stays together in one place.
          </p>
        </div>
        <ol className="grid gap-7 sm:grid-cols-2">
          {STEPS.map(([number, title, description]) => (
            <li key={number} className="flex gap-4">
              <span className="font-serif text-3xl italic text-sage">{number}</span>
              <span>
                <span className="block text-sm font-semibold">{title}</span>
                <span className="mt-1 block text-xs leading-6 text-ink/60">{description}</span>
              </span>
            </li>
          ))}
        </ol>
      </section>

      <section>
        <div className="mb-8 max-w-2xl">
          <p className="eyebrow mb-3">Trust, by design</p>
          <h2 className="text-3xl font-semibold sm:text-4xl">{t("whyTitle")} <span className="font-serif font-normal italic text-sage">{t("whyAccent")}</span></h2>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {TRUST.map(([Icon, title, description]) => (
            <article key={title} className="rounded-2xl border border-line bg-card p-6 shadow-sm transition hover:-translate-y-1 hover:border-sage/40">
              <Icon size={20} className="text-sage" aria-hidden="true" />
              <h3 className="mt-5 font-semibold">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-ink/60">{description}</p>
            </article>
          ))}
        </div>
      </section>

      {(!user || canBrowse) && <section className="border border-line bg-card p-6 sm:p-9">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow mb-2">Provider network</p>
            <h2 className="text-2xl font-semibold">{t("featuredTitle")}</h2>
          </div>
          {canBrowse && <Link to="/services" className="text-xs font-semibold text-sage hover:underline">Find a service →</Link>}
        </div>
        {!user ? (
          <p className="max-w-xl text-sm leading-6 text-ink/60">{t("signInToBrowse")}</p>
        ) : providersLoading ? (
          <p className="text-sm text-ink/50">Loading verified profiles…</p>
        ) : providers?.data?.length ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {providers.data.map((profile) => (
              <Link
                key={profile.id}
                to={`/providers/${profile.id}?category=${encodeURIComponent(profile.categories[0] || "")}&area=${encodeURIComponent(profile.areas[0] || "")}`}
                state={{ profile }}
                className="border border-line bg-paper p-5 transition hover:border-sage/60"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold">{profile.user?.name || "Verified provider"}</p>
                    <p className="mt-1 text-xs capitalize text-ink/55">{profile.categories.map((item) => CATEGORY_LABEL[item]).join(" · ")}</p>
                  </div>
                  <VerifiedBadge />
                </div>
                <p className="mt-4 line-clamp-2 text-sm leading-6 text-ink/60">{profile.bio || "A verified Sahulat service provider."}</p>
                <div className="mt-4 flex justify-between border-t border-line pt-3 text-xs text-ink/55">
                  <span>{profile.areas.join(", ")}</span>
                  <span>{profile.rating ? `★ ${profile.rating} (${profile.ratingCount})` : "New profile"}</span>
                </div>
              </Link>
            ))}
          </div>
        ) : providers ? (
          <Empty text="No verified providers are available to show yet." />
        ) : null}
      </section>}

      <section className="relative overflow-hidden rounded-[24px] border border-line bg-[#111A19] px-6 py-10 shadow-xl sm:px-10 sm:py-14">
        <div className="pointer-events-none absolute -right-10 -top-20 h-72 w-72 rounded-full bg-[#A3F044]/10 blur-3xl" />
        <div className="relative grid items-center gap-8 md:grid-cols-[1fr_auto]">
          <div>
            <p className="eyebrow mb-3 text-[#A3F044]">Already booked?</p>
            <h2 className="text-3xl font-semibold text-[#F5F7F4]">{t("trackingTitle")} <span className="font-serif font-normal italic text-[#A3F044]">{t("trackingAccent")}</span></h2>
            <p className="mt-3 max-w-lg text-sm leading-6 text-[#A5B1AA]">Use the tracking number on your receipt to see the latest saved status and the complete booking timeline. No login is needed.</p>
          </div>
          <Link to="/track" className="btn btn-sage justify-self-start md:justify-self-end">Track booking <ArrowRight size={15} aria-hidden="true" /></Link>
        </div>
      </section>
    </div>
  );
}
