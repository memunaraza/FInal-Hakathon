import { Link } from "react-router-dom";
import { useFetch } from "../../lib/useFetch";
import { fmtDate } from "../../lib/format";
import { Empty, ErrorBox, Loading, PageHeader } from "../../components/ui";

export default function Reviews() {
  const { data, loading, error } = useFetch("/bookings", { status: "Completed", page: 1, limit: 50, sort: "-createdAt" });

  return (
    <div>
      <PageHeader eyebrow="Share your experience" title="Service" italic="reviews" />
      <p className="mb-5 max-w-2xl text-sm leading-6 text-ink/60">Open a completed booking to submit a review. The booking page will confirm if a review was already recorded.</p>
      <ErrorBox message={error} />
      {loading && !data && <Loading />}
      {data && data.data.length === 0 && <Empty text="Completed bookings eligible for review will appear here." />}
      <div className="grid gap-3 md:grid-cols-2">
        {data?.data.map((booking) => (
          <article key={booking._id} className="card flex flex-col justify-between gap-5">
            <div>
              <p className="eyebrow">{booking.trackingNumber}</p>
              <h2 className="mt-2 font-semibold">{booking.serviceName}</h2>
              <p className="mt-1 text-xs text-ink/50">{booking.area} · {fmtDate(booking.createdAt)}</p>
            </div>
            <Link to={`/bookings/${booking._id}`} className="btn btn-light self-start">Open booking and review</Link>
          </article>
        ))}
      </div>
      {data?.pagination?.pages > 1 && <p className="mt-4 text-xs text-ink/45">Showing the most recent 50 completed bookings. Review older bookings from My bookings.</p>}
    </div>
  );
}
