import { Link } from "react-router-dom";
import { fmtDate, money } from "../lib/format";
import { CATEGORY_LABEL } from "../lib/constants";
import { StatusBadge } from "./ui";

const PAY_STYLE = {
  paid: "bg-emerald-50 text-emerald-800 border-emerald-200",
  refunded: "bg-amber-50 text-amber-800 border-amber-200",
  unpaid: "bg-paper text-ink/60 border-line",
};

// children = extra action buttons shown at the bottom (e.g. Accept)
export default function BookingCard({ booking: b, showCustomer = false, children }) {
  return (
    <div className="card transition hover:bg-card">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <Link to={`/bookings/${b._id}`} className="text-sm font-bold hover:underline">{b.trackingNumber}</Link>
          <p className="font-semibold">{b.serviceName}</p>
          <p className="text-xs text-ink/60">
            {CATEGORY_LABEL[b.category]} &middot; {b.area}
            {showCustomer && b.customer?.name ? ` · ${b.customer.name}` : ""}
          </p>
          <p className="text-xs text-ink/50">{fmtDate(b.scheduledAt)}</p>
        </div>
        <div className="flex flex-col items-end gap-1.5">
          <StatusBadge status={b.status} />
          <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${PAY_STYLE[b.paymentStatus]}`}>
            {b.paymentStatus}
          </span>
          <span className="text-sm font-semibold">{money(b.price)}</span>
        </div>
      </div>
      {children && <div className="mt-4 flex flex-wrap gap-2 border-t border-line pt-3">{children}</div>}
    </div>
  );
}
