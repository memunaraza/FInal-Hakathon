import { Link, useParams } from "react-router-dom";
import { QRCodeSVG } from "qrcode.react";
import { fmtDate, money } from "../../lib/format";
import { useFetch } from "../../lib/useFetch";
import { ErrorBox, Loading, VerifiedBadge } from "../../components/ui";

export default function Receipt() {
  const { id } = useParams();
  const { data, loading, error } = useFetch(`/bookings/${id}/receipt`);
  const r = data?.receipt;

  // The QR code opens the PUBLIC tracking page (limited info, no login)
  const trackUrl = r ? `${window.location.origin}/track/${r.trackingNumber}` : "";

  return (
    <div className="mx-auto max-w-lg">
      <div className="mb-4 flex justify-between print:hidden">
        <Link to={`/bookings/${id}`} className="text-xs font-semibold text-sage-dark hover:underline">&larr; Back to booking</Link>
        {r && <button className="btn btn-dark !py-2" onClick={() => window.print()}>Print</button>}
      </div>

      {loading && <Loading />}
      <ErrorBox message={error} />

      {r && (
        <div className="relative overflow-hidden rounded-2xl border border-line bg-card p-8 shadow-sm">
          {r.paymentStatus === "refunded" && (
            <span className="absolute right-6 top-6 rotate-6 rounded border-2 border-amber-500 px-3 py-1 text-sm font-bold uppercase tracking-widest text-amber-600">
              Refunded
            </span>
          )}
          <p className="eyebrow">Sahulat receipt</p>
          <h1 className="mt-1 text-2xl font-semibold">{r.receiptNo}</h1>

          <dl className="mt-6 space-y-3 text-sm">
            {[
              ["Tracking number", r.trackingNumber],
              ["Service", `${r.service} (${r.category})`],
              ["Area", r.area],
              ["Scheduled", fmtDate(r.scheduledAt)],
              ["Booking status", r.bookingStatus],
              ["Customer", r.customer],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 border-b border-line pb-2">
                <dt className="text-ink/50">{k}</dt>
                <dd className="text-right font-medium">{v}</dd>
              </div>
            ))}
            <div className="flex justify-between gap-4 border-b border-line pb-2">
              <dt className="text-ink/50">Provider</dt>
              <dd className="flex items-center gap-2 text-right font-medium">
                {r.provider ? <>{r.provider.name} {r.provider.verified && <VerifiedBadge />}</> : "Not assigned"}
              </dd>
            </div>
            <div className="flex justify-between gap-4 border-b border-line pb-2">
              <dt className="text-ink/50">Paid with</dt>
              <dd className="font-medium">{r.method}</dd>
            </div>
            <div className="flex justify-between gap-4 pb-2">
              <dt className="text-ink/50">Paid on</dt>
              <dd className="font-medium">{fmtDate(r.paidAt)}</dd>
            </div>
          </dl>

          <div className="mt-4 flex items-end justify-between rounded-xl bg-cream p-4">
            <div>
              <p className="eyebrow">Total</p>
              <p className="text-3xl font-semibold">{money(r.amount)}</p>
            </div>
            <div className="text-center">
              <QRCodeSVG value={trackUrl} size={84} />
              <p className="mt-1 text-[9px] uppercase tracking-wider text-ink/40">Scan to track</p>
            </div>
          </div>
          <p className="mt-4 text-center text-[11px] text-ink/40">Simulated payment. No real money was moved.</p>
        </div>
      )}
    </div>
  );
}
