import { useState } from "react";
import { Link } from "react-router-dom";
import { fmtDate, money } from "../../lib/format";
import { useFetch } from "../../lib/useFetch";
import { Empty, ErrorBox, Loading, PageHeader, Pagination, StatusBadge } from "../../components/ui";

export default function Payments() {
  const [page, setPage] = useState(1);
  const { data, loading, error } = useFetch("/bookings", { paymentStatus: "paid", page, limit: 10, sort: "-createdAt" });

  return (
    <div>
      <PageHeader eyebrow="Your financial activity" title="Payment" italic="history">
        <Link to="/wallet" className="btn btn-light">Open wallet</Link>
      </PageHeader>
      <p className="mb-5 max-w-2xl text-sm leading-6 text-ink/60">Completed booking charges are listed here. Receipts are linked to their booking; wallet top-ups and refunds remain in Wallet history.</p>
      <ErrorBox message={error} />
      {loading && !data && <Loading />}
      {data && data.data.length === 0 && <Empty text="No paid bookings to show yet." />}
      {data?.data?.length > 0 && (
        <div className="card overflow-x-auto !p-0">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-line text-[10px] uppercase tracking-wider text-ink/45">
              <tr>{["Booking", "Service", "Date", "Amount", "Status", "Receipt"].map((item) => <th key={item} className="px-4 py-3 font-semibold">{item}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-line">
              {data.data.map((booking) => (
                <tr key={booking._id} className="hover:bg-card">
                  <td className="px-4 py-3 font-semibold"><Link to={`/bookings/${booking._id}`} className="hover:text-sage">{booking.trackingNumber}</Link></td>
                  <td className="px-4 py-3">{booking.serviceName}</td>
                  <td className="px-4 py-3 text-xs text-ink/55">{fmtDate(booking.createdAt)}</td>
                  <td className="px-4 py-3 font-semibold">{money(booking.price)}</td>
                  <td className="px-4 py-3"><StatusBadge status={booking.status} /></td>
                  <td className="px-4 py-3"><Link to={`/bookings/${booking._id}/receipt`} className="text-xs font-semibold text-sage hover:underline">View receipt</Link></td>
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
