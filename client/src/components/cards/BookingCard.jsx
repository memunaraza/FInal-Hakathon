import { Link } from "react-router-dom";
import { Calendar, MapPin, ArrowUpRight, UserCheck } from "lucide-react";
import StatusBadge from "../common/StatusBadge";
import { capitalizeArea, formatDateTime, formatPKR } from "../../utils/formatters";

export default function BookingCard({ booking, detailPath, actions }) {
  return (
    <div className="citrus-card p-5 hover:border-[#171917] transition flex flex-col gap-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-mono text-xs font-bold bg-[#F4F3EB] border border-[#DADDD3] px-2 py-0.5 text-[#171917]">
              {booking.trackingNumber}
            </span>
            <span className="text-[11px] uppercase tracking-wider font-semibold text-[#9A9E96]">
              {booking.category}
            </span>
          </div>
          <h3 className="font-display text-lg font-bold text-[#171917] mt-1.5">
            {booking.serviceName}
          </h3>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <StatusBadge status={booking.status} />
          <StatusBadge status={booking.paymentStatus} />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs text-[#30352F] bg-[#F4F3EB]/70 border border-[#DADDD3] p-3">
        <div className="flex items-center gap-1.5">
          <MapPin className="w-3.5 h-3.5 text-[#9A9E96] shrink-0" />
          <span className="truncate">{capitalizeArea(booking.area)}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Calendar className="w-3.5 h-3.5 text-[#9A9E96] shrink-0" />
          <span className="truncate">{formatDateTime(booking.scheduledAt)}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <UserCheck className="w-3.5 h-3.5 text-[#9A9E96] shrink-0" />
          <span className="truncate">
            {booking.provider?.name || "Awaiting provider"}
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <span className="font-display text-base font-bold text-[#171917]">
          {formatPKR(booking.price)}
        </span>

        <div className="flex items-center gap-2 flex-wrap">
          {actions}
          {detailPath && (
            <Link to={detailPath} className="btn-dark px-3.5 py-2 text-xs">
              Details <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
