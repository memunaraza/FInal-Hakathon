import { useState } from "react";
import { Link } from "react-router-dom";
import { STATUSES } from "../../lib/constants";
import { useFetch } from "../../lib/useFetch";
import { usePollingRefresh } from "../../context/NotificationContext";
import BookingCard from "../../components/BookingCard";
import { Empty, ErrorBox, Loading, PageHeader, Pagination } from "../../components/ui";

export default function Bookings() {
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const { data, loading, error, reload } = useFetch("/bookings", { page, limit: 8, status: status || undefined });

  // Refresh from REST when notification polling signals a possible booking change.
  usePollingRefresh(reload);

  return (
    <div>
      <PageHeader eyebrow="Your bookings" title="My" italic="bookings">
        <div className="flex gap-2">
          <select className="input !w-auto" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
            <option value="">All statuses</option>
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
          <Link to="/services" className="btn btn-dark">New booking</Link>
        </div>
      </PageHeader>

      <ErrorBox message={error} />
      {loading && !data && <Loading />}
      {data && data.data.length === 0 && <Empty text="No bookings yet" />}
      <div className="grid gap-4 md:grid-cols-2">
        {data?.data.map((b) => <BookingCard key={b._id} booking={b} />)}
      </div>
      <Pagination pagination={data?.pagination} onChange={setPage} />
    </div>
  );
}
