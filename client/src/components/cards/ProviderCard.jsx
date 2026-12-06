import { Link } from "react-router-dom";
import { ShieldCheck, Star, MapPin, Briefcase, ArrowUpRight } from "lucide-react";
import { capitalizeArea } from "../../utils/formatters";
import { CATEGORY_MAP } from "../../utils/constants";

export default function ProviderCard({ provider, onSelect }) {
  const name = provider?.user?.name || "Verified Specialist";
  const initials = name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="citrus-card p-5 flex flex-col justify-between gap-4 hover:border-[#171917] transition group">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-[#171917] text-[#D5FF36] font-display font-bold text-base flex items-center justify-center shrink-0 border border-[#171917]">
              {initials}
            </div>
            <div>
              <div className="flex items-center gap-1.5 flex-wrap">
                <h3 className="font-display text-base font-bold text-[#171917]">
                  {name}
                </h3>
                {provider.verified && (
                  <span
                    title="CNIC & credentials verified by Sahulat"
                    className="inline-flex items-center gap-1 bg-[#D5FF36] border border-[#171917] px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#171917]"
                  >
                    <ShieldCheck className="w-3 h-3" />
                    Verified
                  </span>
                )}
              </div>
              <div className="flex items-center gap-3 mt-1 text-xs text-[#30352F]">
                <span className="inline-flex items-center gap-1 font-medium">
                  <Star className="w-3.5 h-3.5 fill-[#E7A93B] text-[#E7A93B]" />
                  {provider.rating ? `${provider.rating} (${provider.ratingCount})` : "New"}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Briefcase className="w-3.5 h-3.5 text-[#9A9E96]" />
                  {provider.experienceYears || 0} yrs exp
                </span>
              </div>
            </div>
          </div>
        </div>

        {provider.bio && (
          <p className="mt-3 text-sm text-[#30352F] line-clamp-2 leading-relaxed">
            {provider.bio}
          </p>
        )}

        <div className="mt-3 flex flex-wrap gap-1.5">
          {(provider.categories || []).map((cat) => (
            <span
              key={cat}
              className="border border-[#DADDD3] bg-[#F4F3EB] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#171917]"
            >
              {CATEGORY_MAP[cat]?.shortLabel || cat}
            </span>
          ))}
        </div>

        <div className="mt-2.5 flex items-center gap-1.5 text-xs text-[#30352F]">
          <MapPin className="w-3.5 h-3.5 text-[#9A9E96] shrink-0" />
          <span className="truncate">
            {(provider.areas || []).map(capitalizeArea).join(", ") || "Multiple areas"}
          </span>
        </div>
      </div>

      <div className="pt-3 border-t border-[#DADDD3] flex items-center justify-between gap-2">
        <Link
          to={`/providers/${provider.id}`}
          state={{ provider }}
          className="inline-flex items-center gap-1 text-xs font-display font-bold uppercase tracking-wider text-[#171917] group-hover:underline"
        >
          View Profile <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>

        {onSelect ? (
          <button
            type="button"
            onClick={() => onSelect(provider)}
            className="btn-lime px-3 py-1.5 text-xs"
          >
            Select
          </button>
        ) : (
          <Link to="/book" className="btn-dark px-3 py-1.5 text-xs">
            Book Service
          </Link>
        )}
      </div>
    </div>
  );
}
