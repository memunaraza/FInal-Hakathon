import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams, useLocation } from "react-router-dom";
import {
  Check,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  Calendar,
  MapPin,
  FileText,
  Sparkles,
  Wallet,
} from "lucide-react";
import { servicesAPI, providersAPI, bookingsAPI } from "../../services/endpoints";
import { getErrorMessage } from "../../services/api";
import { CATEGORIES, CATEGORY_MAP, POPULAR_AREAS } from "../../utils/constants";
import { capitalizeArea, formatDateTime, formatPKR } from "../../utils/formatters";
import { ErrorBanner, SkeletonCard } from "../../components/common/Feedback";

const STEPS = [
  { num: 1, label: "Service" },
  { num: 2, label: "Providers" },
  { num: 3, label: "Schedule" },
  { num: 4, label: "Location" },
  { num: 5, label: "Notes" },
  { num: 6, label: "Review" },
  { num: 7, label: "Confirm" },
];

export default function CreateBookingPage() {
  const [searchParams] = useSearchParams();
  const { state } = useLocation();
  const navigate = useNavigate();

  const preselectedServiceId = searchParams.get("serviceId") || state?.service?._id || "";

  const [step, setStep] = useState(1);
  const [services, setServices] = useState([]);
  const [loadingServices, setLoadingServices] = useState(true);
  const [catFilter, setCatFilter] = useState("");
  const [providers, setProviders] = useState([]);
  const [loadingProviders, setLoadingProviders] = useState(false);

  const [selectedService, setSelectedService] = useState(state?.service || null);
  const [scheduledDate, setScheduledDate] = useState("");
  const [scheduledTime, setScheduledTime] = useState("11:00");
  const [area, setArea] = useState("gulshan");
  const [customArea, setCustomArea] = useState("");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [createdBooking, setCreatedBooking] = useState(null);

  // Default tomorrow's date for quick booking
  useEffect(() => {
    const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
    setScheduledDate(tomorrow.toISOString().slice(0, 10));
  }, []);

  useEffect(() => {
    setLoadingServices(true);
    servicesAPI
      .list({ limit: 50 })
      .then(({ data }) => {
        const list = data.data || [];
        setServices(list);
        if (preselectedServiceId && !selectedService) {
          const match = list.find((s) => s._id === preselectedServiceId);
          if (match) setSelectedService(match);
        }
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoadingServices(false));
  }, [preselectedServiceId]);

  const effectiveArea = (customArea.trim() || area).toLowerCase();

  // Fetch verified providers matching selected service category & area
  useEffect(() => {
    if (!selectedService) return;
    setLoadingProviders(true);
    const params = { category: selectedService.category, limit: 12 };
    if (effectiveArea) params.area = effectiveArea;
    providersAPI
      .list(params)
      .then(({ data }) => setProviders(data.data || []))
      .catch(() => setProviders([]))
      .finally(() => setLoadingProviders(false));
  }, [selectedService, effectiveArea]);

  const scheduledIso =
    scheduledDate && scheduledTime
      ? new Date(`${scheduledDate}T${scheduledTime}:00`).toISOString()
      : "";

  const canAdvance = () => {
    setError("");
    if (step === 1 && !selectedService) {
      setError("Please select a service to continue.");
      return false;
    }
    if (step === 3) {
      if (!scheduledDate || !scheduledTime) {
        setError("Select a preferred date and time.");
        return false;
      }
      if (new Date(`${scheduledDate}T${scheduledTime}:00`).getTime() <= Date.now()) {
        setError("Scheduled date and time must be in the future.");
        return false;
      }
    }
    if (step === 4) {
      if (!effectiveArea || effectiveArea.length < 2) {
        setError("Please choose or enter a valid service area.");
        return false;
      }
      if (!address.trim() || address.trim().length < 5) {
        setError("Please enter your complete street address (min 5 characters).");
        return false;
      }
    }
    return true;
  };

  const nextStep = () => {
    if (canAdvance()) setStep((s) => Math.min(s + 1, 6));
  };

  const prevStep = () => {
    setError("");
    setStep((s) => Math.max(s - 1, 1));
  };

  const handleConfirm = async () => {
    if (submitting || createdBooking) return; // Prevent duplicate booking submissions
    setError("");
    setSubmitting(true);
    try {
      const { data } = await bookingsAPI.create({
        serviceId: selectedService._id,
        area: effectiveArea,
        address: address.trim(),
        scheduledAt: scheduledIso,
        notes: notes.trim(),
      });
      setCreatedBooking(data.booking);
      setStep(7);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const filteredServices = catFilter
    ? services.filter((s) => s.category === catFilter)
    : services;

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <span className="section-kicker">
          <Sparkles className="w-3.5 h-3.5" /> Multi-Step Dispatch
        </span>
        <h1 className="font-display text-3xl font-bold uppercase mt-1">
          Book a Sahulat Service
        </h1>
      </div>

      {/* Step Indicator */}
      <div className="grid grid-cols-7 gap-1.5">
        {STEPS.map((s) => {
          const active = step === s.num;
          const done = step > s.num || (step === 7 && s.num === 7);
          return (
            <div
              key={s.num}
              className={`border p-2 text-center transition ${
                active
                  ? "bg-[#D5FF36] border-[#171917] text-[#171917]"
                  : done
                  ? "bg-[#171917] border-[#171917] text-[#D5FF36]"
                  : "bg-white border-[#DADDD3] text-[#9A9E96]"
              }`}
            >
              <span className="block font-mono text-[10px] font-bold">0{s.num}</span>
              <span className="hidden sm:block font-display text-[11px] font-bold uppercase tracking-wider truncate">
                {s.label}
              </span>
            </div>
          );
        })}
      </div>

      <ErrorBanner message={error} />

      {/* STEP 1: SELECT SERVICE */}
      {step === 1 && (
        <div className="space-y-5">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setCatFilter("")}
              className={`px-3 py-1.5 text-xs font-display font-bold uppercase border ${
                catFilter === ""
                  ? "bg-[#171917] text-[#D5FF36] border-[#171917]"
                  : "bg-white border-[#DADDD3]"
              }`}
            >
              All
            </button>
            {CATEGORIES.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setCatFilter(c.id)}
                className={`px-3 py-1.5 text-xs font-display font-bold uppercase border ${
                  catFilter === c.id
                    ? "bg-[#D5FF36] text-[#171917] border-[#171917]"
                    : "bg-white border-[#DADDD3]"
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>

          {loadingServices ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <SkeletonCard rows={2} />
              <SkeletonCard rows={2} />
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {filteredServices.map((srv) => {
                const isSelected = selectedService?._id === srv._id;
                return (
                  <button
                    key={srv._id}
                    type="button"
                    onClick={() => setSelectedService(srv)}
                    className={`text-left border p-5 transition flex flex-col justify-between gap-3 ${
                      isSelected
                        ? "bg-[#D5FF36] border-[#171917] shadow-citrus"
                        : "bg-white border-[#DADDD3] hover:border-[#171917]"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 bg-[#171917] text-[#D5FF36]">
                          {CATEGORY_MAP[srv.category]?.shortLabel || srv.category}
                        </span>
                        {isSelected && <Check className="w-4 h-4 text-[#171917]" />}
                      </div>
                      <h3 className="font-display text-lg font-bold mt-2">{srv.name}</h3>
                      <p className="text-xs text-[#30352F] mt-1">{srv.description}</p>
                    </div>
                    <p className="font-display text-lg font-bold">
                      {formatPKR(srv.basePrice)}
                    </p>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* STEP 2: VERIFIED PROVIDERS IN NETWORK */}
      {step === 2 && (
        <div className="citrus-card p-6 space-y-5">
          <div>
            <h2 className="font-display text-xl font-bold uppercase">
              Verified Specialists Available
            </h2>
            <p className="text-sm text-[#30352F] mt-1">
              Sahulat dispatches your request immediately to all CNIC-verified{" "}
              <span className="font-semibold uppercase">{selectedService?.category}</span>{" "}
              specialists in your selected area. The first verified professional to claim your booking is assigned atomically.
            </p>
          </div>

          {loadingProviders ? (
            <SkeletonCard rows={3} />
          ) : providers.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {providers.map((p) => (
                <div
                  key={p.id}
                  className="border border-[#DADDD3] bg-[#F4F3EB]/60 p-4 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-display font-bold text-[#171917]">
                      {p.user?.name}
                    </p>
                    <span className="inline-flex items-center gap-1 bg-[#D5FF36] border border-[#171917] px-2 py-0.5 text-[10px] font-bold uppercase">
                      <ShieldCheck className="w-3 h-3" /> Verified
                    </span>
                  </div>
                  <p className="text-xs text-[#30352F]">{p.bio}</p>
                  <p className="text-[11px] font-mono text-[#30352F]">
                    {p.experienceYears} yrs exp ·{" "}
                    {p.rating ? `${p.rating}★ (${p.ratingCount})` : "New"}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="border border-[#DADDD3] bg-[#F4F3EB] p-5 text-sm text-[#30352F]">
              Your booking will be broadcast to verified{" "}
              <span className="font-semibold uppercase">{selectedService?.category}</span>{" "}
              providers covering your neighborhood once confirmed.
            </div>
          )}
        </div>
      )}

      {/* STEP 3: DATE & TIME */}
      {step === 3 && (
        <div className="citrus-card p-6 space-y-5">
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-[#171917]" />
            <h2 className="font-display text-xl font-bold uppercase">
              Choose Date &amp; Time
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="citrus-label">Preferred Date</label>
              <input
                type="date"
                min={new Date().toISOString().slice(0, 10)}
                value={scheduledDate}
                onChange={(e) => setScheduledDate(e.target.value)}
                className="citrus-input"
              />
            </div>

            <div>
              <label className="citrus-label">Preferred Arrival Time</label>
              <input
                type="time"
                value={scheduledTime}
                onChange={(e) => setScheduledTime(e.target.value)}
                className="citrus-input"
              />
            </div>
          </div>
        </div>
      )}

      {/* STEP 4: SERVICE LOCATION */}
      {step === 4 && (
        <div className="citrus-card p-6 space-y-5">
          <div className="flex items-center gap-2">
            <MapPin className="w-5 h-5 text-[#171917]" />
            <h2 className="font-display text-xl font-bold uppercase">
              Enter Service Location
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="citrus-label">Neighborhood / Area</label>
              <select
                value={area}
                onChange={(e) => {
                  setArea(e.target.value);
                  setCustomArea("");
                }}
                className="citrus-input"
              >
                {POPULAR_AREAS.map((a) => (
                  <option key={a.value} value={a.value}>
                    {a.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="citrus-label">Or Type Custom Area</label>
              <input
                type="text"
                value={customArea}
                onChange={(e) => setCustomArea(e.target.value)}
                placeholder="e.g. nazimabad, bahria town"
                className="citrus-input"
              />
            </div>
          </div>

          <div>
            <label className="citrus-label">Complete Street Address</label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="House 42-B, Street 7, Block 13-D, Gulshan-e-Iqbal"
              className="citrus-input"
            />
            <p className="mt-1 text-[11px] text-[#9A9E96]">
              Exact street address is shared with the provider only after they accept your booking.
            </p>
          </div>
        </div>
      )}

      {/* STEP 5: NOTES */}
      {step === 5 && (
        <div className="citrus-card p-6 space-y-4">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-[#171917]" />
            <h2 className="font-display text-xl font-bold uppercase">
              Booking Notes &amp; Instructions
            </h2>
          </div>
          <textarea
            rows={4}
            maxLength={500}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Describe the issue, floor/gate entry instructions, or equipment details (optional)..."
            className="citrus-input"
          />
          <p className="text-right font-mono text-[11px] text-[#9A9E96]">
            {notes.length}/500
          </p>
        </div>
      )}

      {/* STEP 6: REVIEW */}
      {step === 6 && selectedService && (
        <div className="citrus-card p-6 sm:p-8 shadow-citrus space-y-6">
          <h2 className="font-display text-2xl font-bold uppercase">
            Review &amp; Confirm Booking
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#F4F3EB] border border-[#DADDD3] p-5 text-sm">
            <div>
              <span className="citrus-label">Service</span>
              <p className="font-display font-bold text-base">{selectedService.name}</p>
              <p className="text-xs text-[#30352F] uppercase">{selectedService.category}</p>
            </div>
            <div>
              <span className="citrus-label">Server-Verified Price</span>
              <p className="font-display font-bold text-xl text-[#171917]">
                {formatPKR(selectedService.basePrice)}
              </p>
            </div>
            <div>
              <span className="citrus-label">Scheduled For</span>
              <p className="font-medium">{formatDateTime(scheduledIso)}</p>
            </div>
            <div>
              <span className="citrus-label">Area &amp; Address</span>
              <p className="font-medium">{capitalizeArea(effectiveArea)}</p>
              <p className="text-xs text-[#30352F]">{address}</p>
            </div>
            {notes && (
              <div className="sm:col-span-2">
                <span className="citrus-label">Notes</span>
                <p className="text-xs text-[#30352F]">{notes}</p>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={handleConfirm}
            disabled={submitting}
            className="btn-lime w-full justify-center py-3.5"
          >
            {submitting ? "Creating Booking..." : "Confirm & Dispatch Booking"}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* STEP 7: CONFIRMATION */}
      {step === 7 && createdBooking && (
        <div className="bg-[#171917] text-[#F4F3EB] border border-[#171917] p-6 sm:p-8 shadow-citrus-lime space-y-6">
          <div className="inline-flex items-center gap-2 bg-[#D5FF36] text-[#171917] px-3 py-1 text-xs font-bold uppercase tracking-wider">
            <Check className="w-4 h-4" /> Booking Dispatched
          </div>

          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-[#9A9E96]">
              Tracking Number
            </p>
            <h2 className="font-mono text-3xl sm:text-4xl font-bold text-[#D5FF36] mt-1">
              {createdBooking.trackingNumber}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-y border-[#30352F] py-4 text-sm">
            <div>
              <span className="text-[10px] uppercase tracking-widest text-[#9A9E96]">
                Service
              </span>
              <p className="font-semibold">{createdBooking.serviceName}</p>
            </div>
            <div>
              <span className="text-[10px] uppercase tracking-widest text-[#9A9E96]">
                Area
              </span>
              <p className="font-semibold">{capitalizeArea(createdBooking.area)}</p>
            </div>
            <div>
              <span className="text-[10px] uppercase tracking-widest text-[#9A9E96]">
                Total Amount
              </span>
              <p className="font-display font-bold text-[#D5FF36]">
                {formatPKR(createdBooking.price)}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => navigate(`/customer/bookings/${createdBooking._id}`)}
              className="btn-lime"
            >
              <Wallet className="w-4 h-4" /> Pay &amp; View Details
            </button>
            <Link to="/customer/bookings" className="btn-outline border-[#F4F3EB] text-[#F4F3EB] hover:bg-[#F4F3EB] hover:text-[#171917]">
              All My Bookings
            </Link>
          </div>
        </div>
      )}

      {/* Navigation Footer for Steps 1-6 */}
      {step < 7 && (
        <div className="flex items-center justify-between pt-2">
          <button
            type="button"
            onClick={prevStep}
            disabled={step === 1}
            className="btn-outline px-4 py-2 text-xs disabled:opacity-30"
          >
            <ArrowLeft className="w-4 h-4" /> Back
          </button>

          {step < 6 && (
            <button type="button" onClick={nextStep} className="btn-dark px-5 py-2.5 text-xs">
              Continue <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
