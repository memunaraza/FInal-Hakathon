import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { formatPKR } from "../../utils/formatters";
import { CATEGORY_MAP } from "../../utils/constants";

export default function ServiceCard({ service, onBook }) {
  const cat = CATEGORY_MAP[service.category];

  return (
    <div className="citrus-card p-5 flex flex-col justify-between gap-4 hover:border-[#171917] transition group">
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="inline-flex items-center gap-1.5 bg-[#171917] text-[#D5FF36] px-2.5 py-0.5 text-[10px] font-mono uppercase tracking-[0.14em]">
            {cat?.number || "00"} / {cat?.shortLabel || service.category}
          </span>
          {!service.active && (
            <span className="text-[10px] font-semibold uppercase tracking-wider text-[#D94C4C] border border-[#D94C4C] px-2 py-0.5">
              Inactive
            </span>
          )}
        </div>
        <h3 className="font-display text-lg font-bold text-[#171917]">
          {service.name}
        </h3>
        <p className="mt-1.5 text-sm text-[#30352F] leading-relaxed">
          {service.description || "Verified doorstep assistance with upfront fixed pricing."}
        </p>
      </div>

      <div className="pt-4 border-t border-[#DADDD3] flex items-end justify-between gap-3">
        <div>
          <span className="block text-[10px] uppercase tracking-[0.14em] text-[#9A9E96] font-semibold">
            Fixed Rate
          </span>
          <span className="font-display text-xl font-bold text-[#171917]">
            {formatPKR(service.basePrice)}
          </span>
        </div>

        {onBook ? (
          <button
            type="button"
            onClick={() => onBook(service)}
            className="btn-lime px-4 py-2 text-xs"
          >
            Book Now <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        ) : (
          <Link
            to={`/book?serviceId=${service._id}`}
            state={{ service }}
            className="btn-lime px-4 py-2 text-xs"
          >
            Book Now <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        )}
      </div>
    </div>
  );
}
