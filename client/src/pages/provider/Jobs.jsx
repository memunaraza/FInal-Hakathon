import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api, { getErrorMessage } from "../../lib/api";
import { STATUSES } from "../../lib/constants";
import { useFetch } from "../../lib/useFetch";
import { usePollingRefresh } from "../../context/NotificationContext";
import { useToast } from "../../context/ToastContext";
import BookingCard from "../../components/BookingCard";
import { Empty, ErrorBox, Loading, PageHeader, Pagination } from "../../components/ui";

export default function Jobs() {
  const toast = useToast();
  const navigate = useNavigate();
  const [tab, setTab] = useState("available");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);

  const params = { page, limit: 8, ...(tab === "available" ? { scope: "available" } : { status: status || undefined }) };
  const { data, loading, error, reload } = useFetch("/bookings", params);

  // Refresh from REST when notification polling signals a possible booking change.
  usePollingRefresh(reload);

  const accept = async (b) => {
    try {
      await api.patch(`/bookings/${b._id}/status`, { status: "Accepted" });
      toast.success(`You accepted ${b.trackingNumber}`);
      navigate(`/bookings/${b._id}`);
    } catch (e) {
      toast.error(getErrorMessage(e)); // e.g. another provider was faster
      reload();
    }
  };

  const switchTab = (t) => {
    setTab(t);
    setPage(1);
  };

  return (
    <div>
      <PageHeader eyebrow="Provider" title="Your" italic="jobs">
        {tab === "mine" && (
          <select className="input !w-auto" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
            <option value="">All statuses</option>
            {STATUSES.filter((s) => s !== "Requested").map((s) => <option key={s}>{s}</option>)}
          </select>
        )}
      </PageHeader>

      <div className="mb-6 inline-flex rounded-full border border-line bg-white/70 p-1">
        {[["available", "Available jobs"], ["mine", "My jobs"]].map(([key, label]) => (
          <button
            key={key}
            onClick={() => switchTab(key)}
            className={`rounded-full px-5 py-1.5 text-xs font-semibold transition ${tab === key ? "bg-sage text-[#11170c]" : "text-ink/60"}`}
          >
            {label}
          </button>
        ))}
      </div>

      {error && tab === "available" ? (
        <div className="card">
          <ErrorBox message={error} />
          <p className="mt-3 text-sm text-ink/60">
            Only verified providers can see and accept jobs. <Link to="/provider/profile" className="font-semibold text-sage-dark hover:underline">Check your application</Link>.
          </p>
        </div>
      ) : (
        <ErrorBox message={error} />
      )}

      {loading && !data && <Loading />}
      {data && data.data.length === 0 && !error && <Empty text={tab === "available" ? "No open jobs match your categories and areas right now. Refresh this page to check again." : "No jobs yet"} />}

      <div className="grid gap-4 md:grid-cols-2">
        {!error &&
          data?.data.map((b) => (
            <BookingCard key={b._id} booking={b} showCustomer>
              {tab === "available" ? (
                <button className="btn btn-dark" onClick={() => accept(b)}>Accept job</button>
              ) : (
                <Link to={`/bookings/${b._id}`} className="btn btn-light">Open</Link>
              )}
            </BookingCard>
          ))}
      </div>
      <Pagination pagination={data?.pagination} onChange={setPage} />
    </div>
  );
}
