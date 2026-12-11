import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import api, { getErrorMessage } from "../../lib/api";
import { CATEGORIES, CATEGORY_IMAGE, CATEGORY_LABEL } from "../../lib/constants";
import { money, toISO } from "../../lib/format";
import { useFetch } from "../../lib/useFetch";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { ArrowRight, Search } from "lucide-react";
import { Empty, ErrorBox, Field, Loading, Modal, PageHeader, Pagination } from "../../components/ui";

// "now" in the format of <input type="datetime-local" min=...>
const nowLocal = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16);

function BookModal({ service, onClose }) {
  const navigate = useNavigate();
  const toast = useToast();
  const { user } = useAuth();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();
  const [error, setError] = useState("");

  const onSubmit = async (v) => {
    setError("");
    try {
      const { data } = await api.post("/bookings", {
        serviceId: service._id,
        area: v.area,
        address: v.address,
        scheduledAt: toISO(v.scheduledAt),
        notes: v.notes,
      });
      toast.success(`Booking ${data.booking.trackingNumber} created`);
      navigate(`/bookings/${data.booking._id}`);
    } catch (e) {
      setError(getErrorMessage(e));
    }
  };

  return (
    <Modal title={`Book: ${service.name}`} onClose={onClose}>
      <p className="mb-4 text-sm text-ink/60">
        Price <b>{money(service.basePrice)}</b> &middot; wallet balance <b>{money(user.walletBalance)}</b>
      </p>
      <ErrorBox message={error} />
      <form onSubmit={handleSubmit(onSubmit)} className="mt-2 space-y-3">
        <Field label="Area (e.g. Gulshan, DHA)" error={errors.area?.message}>
          <input className="input" {...register("area", { required: "Area is required", minLength: { value: 2, message: "Too short" } })} />
        </Field>
        <Field label="Full address" error={errors.address?.message}>
          <input className="input" {...register("address", { required: "Address is required", minLength: { value: 5, message: "At least 5 characters" } })} />
        </Field>
        <Field label="Date and time" error={errors.scheduledAt?.message}>
          <input
            type="datetime-local"
            min={nowLocal()}
            className="input"
            {...register("scheduledAt", {
              required: "Pick a date and time",
              validate: (v) => new Date(v).getTime() > Date.now() || "Must be in the future",
            })}
          />
        </Field>
        <Field label="Notes (optional)" error={errors.notes?.message}>
          <textarea rows={2} className="input" {...register("notes", { maxLength: { value: 500, message: "Max 500 characters" } })} />
        </Field>
        <button className="btn btn-dark w-full" disabled={isSubmitting}>{isSubmitting ? "Booking..." : "Request booking"}</button>
      </form>
    </Modal>
  );
}

export default function Services() {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const [category, setCategory] = useState(searchParams.get("category") || "");
  const [q, setQ] = useState(searchParams.get("search") || "");
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [area, setArea] = useState("");
  const [areaFilter, setAreaFilter] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(location.state?.bookService || null);

  useEffect(() => {
    const t = setTimeout(() => setSearch(q), 300);
    return () => clearTimeout(t);
  }, [q]);

  useEffect(() => {
    const t = setTimeout(() => setAreaFilter(area.trim()), 300);
    return () => clearTimeout(t);
  }, [area]);

  useEffect(() => {
    setCategory(searchParams.get("category") || "");
    setQ(searchParams.get("search") || "");
    setSearch(searchParams.get("search") || "");
  }, [searchParams]);

  useEffect(() => {
    if (location.state?.bookService) setSelected(location.state.bookService);
  }, [location.state]);

  const min = minPrice ? Number(minPrice) : undefined;
  const max = maxPrice ? Number(maxPrice) : undefined;
  const validPriceRange = [min, max].every((price) => price === undefined || (Number.isInteger(price) && price >= 1))
    && !(min !== undefined && max !== undefined && min > max);
  const { data, loading, error } = useFetch(
    "/services",
    {
      page,
      limit: 12,
      category: category || undefined,
      search: search || undefined,
      area: areaFilter || undefined,
      minPrice: validPriceRange ? min : undefined,
      maxPrice: validPriceRange ? max : undefined,
    },
    validPriceRange
  );

  return (
    <div>
      <PageHeader eyebrow="The Sahulat marketplace" title="What do you" italic="need today?" />

      <div className="card mb-6 space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          {["", ...CATEGORIES].map((c) => (
          <button
            key={c || "all"}
            onClick={() => { setCategory(c); setPage(1); }}
            className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition ${category === c ? "border-sage bg-sage text-[#11170c]" : "border-line bg-paper text-ink/70 hover:bg-card"}`}
          >
            {c ? CATEGORY_LABEL[c] : "All"}
          </button>
          ))}
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_0.7fr_0.7fr]">
          <label className="relative">
            <span className="sr-only">Search services</span>
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink/40" />
            <input className="input pl-9" placeholder="Search services..." value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} />
          </label>
          <input className="input" placeholder="Area (e.g. Gulshan)" value={area} onChange={(e) => { setArea(e.target.value); setPage(1); }} aria-label="Filter by area" />
          <input type="number" min="1" step="1" className="input" placeholder="Min PKR" value={minPrice} onChange={(e) => { setMinPrice(e.target.value); setPage(1); }} aria-label="Minimum price" />
          <input type="number" min="1" step="1" className="input" placeholder="Max PKR" value={maxPrice} onChange={(e) => { setMaxPrice(e.target.value); setPage(1); }} aria-label="Maximum price" />
        </div>
        {!validPriceRange && <p role="alert" className="text-xs text-red-700">Prices must be positive whole numbers, and minimum price cannot exceed maximum price.</p>}
      </div>

      <ErrorBox message={error} />
      {loading && !data && <Loading />}
      {data && data.data.length === 0 && <Empty text="No services found" />}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {data?.data.map((s) => (
          <article key={s._id} className="group overflow-hidden rounded-2xl border border-line bg-card shadow-sm transition duration-300 hover:-translate-y-1 hover:border-sage/45 hover:shadow-xl">
            <Link to={`/services/${s._id}?search=${encodeURIComponent(s.name)}`} state={{ service: s }} className="block">
              <div className="relative h-48 overflow-hidden bg-paper">
                {s.imageUrl ? (
                  <img src={s.imageUrl} alt={s.name} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]" />
                ) : (
                  <div
                    aria-hidden="true"
                    className="hero-image h-full w-full transition duration-500 group-hover:scale-[1.03]"
                    style={{ backgroundImage: `url("https://images.unsplash.com/${CATEGORY_IMAGE[s.category] || CATEGORY_IMAGE.home}?auto=format&fit=crop&w=800&q=80")` }}
                  />
                )}
                <span className="absolute bottom-3 left-3 bg-[#080D0D]/80 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-white">{CATEGORY_LABEL[s.category]}</span>
              </div>
            </Link>
            <div className="p-5">
              {s.subcategory && <p className="eyebrow">{s.subcategory}</p>}
              <h2 className="mt-1 text-lg font-semibold">{s.name}</h2>
              <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-ink/60">{s.description || "Service details available on request."}</p>
              <div className="mt-5 flex items-end justify-between gap-3 border-t border-line pt-4">
                <span><span className="block text-[10px] uppercase tracking-wider text-ink/45">Starting from</span><span className="mt-1 block font-semibold">{money(s.basePrice)}</span></span>
                <Link to={`/services/${s._id}?search=${encodeURIComponent(s.name)}`} state={{ service: s }} className="btn btn-light !px-3 !py-2">Details <ArrowRight size={13} /></Link>
              </div>
            </div>
          </article>
        ))}
      </div>

      <Pagination pagination={data?.pagination} onChange={setPage} />
      {selected && <BookModal service={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}
