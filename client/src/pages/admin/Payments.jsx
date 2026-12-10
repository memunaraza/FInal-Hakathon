import { useState } from "react";
import { Link } from "react-router-dom";
import { fmtDate, money } from "../../lib/format";
import { useFetch } from "../../lib/useFetch";
import { Empty, ErrorBox, Loading, PageHeader, Pagination, StatusBadge } from "../../components/ui";

const PAYMENT_STATES = ["", "paid", "refunded", "unpaid"];

export default function AdminPayments() {
  const [paymentStatus, setPaymentStatus] = useState("");
  const [page, setPage] = useState(1);
  const { data, loading, error } = useFetch("/admin/bookings", {
    paymentStatus: paymentStatus || undefined,
    page,
    limit: 10,
    sort: "-createdAt",
  });

  return (
    <div>
      <PageHeader eyebrow="Booking-linked records" title="Payment" italic="status">
        <select
          aria-label="Filter by payment status"
          className="input !w-auto"
          value={paymentStatus}
          onChange={(event) => { setPaymentStatus(event.target.value); setPage(1); }}
        >
          {PAYMENT_STATES.map((state) => <option key={state || "all"} value={state}>{state ? state[0].toUpperCase() + state.slice(1) : "All payments"}</option>)}
        </select>
      </PageHeader>
      <p className="mb-5 text-sm text-ink/60">The current admin API exposes payment status through bookings, not a separate transaction ledger. Revenue figures in the dashboard are simulated and come from the backend statistics response.</p>
      <ErrorBox message={error} />
      {loading && !data && <Loading />}
      {data && data.data.length === 0 && <Empty text="No payment records match this filter." />}
      {data?.data?.length > 0 && (
        <div className="card overflow-x-auto !p-0">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-line text-[10px] uppercase tracking-wider text-ink/45">
              <tr>{["Booking", "Customer", "Service", "Amount", "Payment", "Booking status", "Created"].map((item) => <th key={item} className="px-4 py-3 font-semibold">{item}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-line">
              {data.data.map((booking) => (
                <tr key={booking._id} className="hover:bg-card">
                  <td className="px-4 py-3 font-semibold"><Link to={`/bookings/${booking._id}`} className="hover:text-sage">{booking.trackingNumber}</Link></td>
                  <td className="px-4 py-3">{booking.customer?.name || "—"}</td>
                  <td className="px-4 py-3">{booking.serviceName}</td>
                  <td className="px-4 py-3 font-semibold">{money(booking.price)}</td>
                  <td className="px-4 py-3"><span className="rounded-full border border-line px-2.5 py-1 text-[10px] font-semibold capitalize">{booking.paymentStatus}</span></td>
                  <td className="px-4 py-3"><StatusBadge status={booking.status} /></td>
                  <td className="px-4 py-3 text-xs text-ink/50">{fmtDate(booking.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pagination pagination={data?.pagination} onChange={setPage} />
    </div>
  );
}
