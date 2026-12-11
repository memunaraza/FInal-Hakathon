import { useLocation, useParams, useSearchParams, Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, BadgeCheck, CalendarDays, MapPin, WalletCards } from "lucide-react";
import { useFetch } from "../lib/useFetch";
import { CATEGORY_IMAGE, CATEGORY_LABEL } from "../lib/constants";
import { money } from "../lib/format";
import { ErrorBox, Loading } from "../components/ui";

export default function ServiceDetails() {
  const { id } = useParams();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const initialService = location.state?.service;
  const { data, loading, error } = useFetch(
    initialService?._id === id ? null : "/services",
    { search: searchParams.get("search") || undefined, page: 1, limit: 50 },
    initialService?._id !== id
  );
  const service = initialService?._id === id ? initialService : data?.data?.find((item) => item._id === id);

  if (loading && !service) return <Loading />;
  if (error && !service) return <ErrorBox message={error} />;
  if (!service) {
    return (
      <div className="mx-auto max-w-2xl border border-line bg-card p-8 text-center">
        <h1 className="text-xl font-semibold">Service not found</h1>
        <p className="mt-2 text-sm text-ink/60">This service may no longer be available.</p>
        <Link to="/services" className="btn btn-light mt-5">Back to services</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl">
      <Link to="/services" className="mb-6 inline-flex items-center gap-2 text-xs font-semibold text-ink/55 hover:text-sage"><ArrowLeft size={14} /> All services</Link>
      <div className="grid overflow-hidden rounded-[24px] border border-line bg-card shadow-xl lg:grid-cols-[1.05fr_0.95fr]">
        <div className="relative min-h-72 bg-paper lg:min-h-[480px]">
          {service.imageUrl ? (
            <img src={service.imageUrl} alt={service.name} className="absolute inset-0 h-full w-full object-cover" />
          ) : (
            <div
              aria-hidden="true"
              className="hero-image absolute inset-0"
              style={{ backgroundImage: `url("https://images.unsplash.com/${CATEGORY_IMAGE[service.category] || CATEGORY_IMAGE.home}?auto=format&fit=crop&w=1200&q=85")` }}
            />
          )}
          <span className="absolute left-5 top-5 border border-white/20 bg-[#080D0D]/75 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-white">{CATEGORY_LABEL[service.category]}</span>
        </div>
        <div className="flex flex-col justify-center p-6 sm:p-10 lg:p-12">
          <p className="eyebrow">{service.subcategory || CATEGORY_LABEL[service.category]}</p>
          <h1 className="mt-3 text-3xl font-semibold sm:text-4xl">{service.name}</h1>
          <p className="mt-4 text-sm leading-7 text-ink/65">{service.description || "Service details are provided by Sahulat."}</p>
          <p className="mt-7 border-y border-line py-5 text-2xl font-semibold">{money(service.basePrice)} <span className="text-xs font-normal text-ink/50">per request</span></p>
          <ul className="my-5 space-y-3 text-sm text-ink/65">
            <li className="flex gap-3"><BadgeCheck size={16} className="shrink-0 text-sage" /> Providers must be verified before accepting jobs.</li>
            <li className="flex gap-3"><CalendarDays size={16} className="shrink-0 text-sage" /> Choose a future date and time when requesting.</li>
            <li className="flex gap-3"><WalletCards size={16} className="shrink-0 text-sage" /> Pay from your Sahulat Wallet after requesting.</li>
            {service.areas?.length > 0 && <li className="flex gap-3"><MapPin size={16} className="shrink-0 text-sage" /> Available in {service.areas.join(", ")}.</li>}
          </ul>
          <Link to="/services" state={{ bookService: service }} className="btn btn-sage mt-2 w-full">Request this service <ArrowRight size={15} /></Link>
        </div>
      </div>
    </div>
  );
}
