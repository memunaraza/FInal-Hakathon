import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { fmtDate } from "../lib/format";
import { CATEGORY_LABEL } from "../lib/constants";
import { useFetch } from "../lib/useFetch";
import { ErrorBox, Loading, PageHeader, StatusBadge, Stepper, Timeline } from "../components/ui";

// Public page (no login). Opened from the QR code on a receipt. Shows limited info only.
export default function Track() {
  const { trackingNumber } = useParams();
  const navigate = useNavigate();
  const [tn, setTn] = useState(trackingNumber || "");
  const { data, loading, error } = useFetch(trackingNumber ? `/public/track/${trackingNumber}` : null);

  const submit = (e) => {
    e.preventDefault();
    if (tn.trim()) navigate(`/track/${tn.trim().toUpperCase()}`);
  };

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader eyebrow="Public tracking" title="Track a" italic="booking" />
      <form onSubmit={submit} className="mb-6 flex gap-2">
        <input className="input" placeholder="SH-2026-0001" value={tn} onChange={(e) => setTn(e.target.value)} />
        <button className="btn btn-dark shrink-0">Track</button>
      </form>

      {trackingNumber && loading && <Loading />}
      <ErrorBox message={error} />

      {data && (
        <div className="card space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <p className="eyebrow">Tracking number</p>
              <p className="text-xl font-semibold">{data.trackingNumber}</p>
              <p className="text-sm text-ink/60">
                {data.service} &middot; {CATEGORY_LABEL[data.category]} &middot; {data.area}
              </p>
              <p className="text-xs text-ink/50">Scheduled: {fmtDate(data.scheduledAt)}</p>
            </div>
            <StatusBadge status={data.status} />
          </div>
          <Stepper status={data.status} />
          <Timeline items={data.history} />
        </div>
      )}
    </div>
  );
}
