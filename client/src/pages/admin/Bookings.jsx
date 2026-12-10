import { useState } from "react";
import { Link } from "react-router-dom";
import api, { getErrorMessage } from "../../lib/api";
import { CATEGORIES, CATEGORY_LABEL, STATUSES } from "../../lib/constants";
import { fmtDate, money } from "../../lib/format";
import { useFetch } from "../../lib/useFetch";
import { usePollingRefresh } from "../../context/NotificationContext";
import { useToast } from "../../context/ToastContext";
import { Empty, ErrorBox, Loading, PageHeader, Pagination, StatusBadge } from "../../components/ui";

const EMPTY = { search: "", status: "", category: "", area: "", from: "", to: "" };

export default function AdminBookings() {
  const toast = useToast();
  const [f, setF] = useState(EMPTY);
  const [page, setPage] = useState(1);

  // empty strings are dropped so the API only gets real filters
  const filters = Object.fromEntries(Object.entries(f).filter(([, v]) => v));
  const { data, loading, error, reload } = useFetch("/admin/bookings", { ...filters, page, limit: 10 });
  usePollingRefresh(reload);

  const set = (key) => (e) => {
    setF({ ...f, [key]: e.target.value });
    setPage(1);
  };

  const exportCsv = async () => {
    try {
      const res = await api.get("/admin/bookings/export.csv", { params: filters, responseType: "blob" });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement("a");
      a.href = url;
      a.download = "bookings.csv";
      a.click();
      URL.revokeObjectURL(url);
      toast.success("Bookings exported");
    } catch (e) {
      toast.error(getErrorMessage(e));
    }
  };

  return (
    <div>
      <PageHeader eyebrow="Admin" title="All" italic="bookings">
        <button className="btn btn-dark" onClick={exportCsv}>Export CSV</button>
      </PageHeader>

      <div className="card mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
        <input className="input lg:col-span-2" placeholder="Search tracking no., service, address" value={f.search} onChange={set("search")} />
        <select className="input" value={f.status} onChange={set("status")}>
          <option value="">Any status</option>
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <select className="input" value={f.category} onChange={set("category")}>
          <option value="">Any category</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{CATEGORY_LABEL[c]}</option>)}
        </select>
        <input className="input" placeholder="Area" value={f.area} onChange={(e) => { setF({ ...f, area: e.target.value.toLowerCase() }); setPage(1); }} />
        <button className="btn btn-light" onClick={() => { setF(EMPTY); setPage(1); }}>Reset</button>
        <input type="date" className="input" value={f.from} onChange={set("from")} aria-label="From date" />
        <input type="date" className="input" value={f.to} onChange={set("to")} aria-label="To date" />
      </div>

      <ErrorBox message={error} />
      {loading && !data && <Loading />}
      {data && data.data.length === 0 && <Empty text="No bookings match these filters" />}

      {data && data.data.length > 0 && (
        <div className="card overflow-x-auto !p-0">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-line text-[11px] uppercase tracking-wider text-ink/50">
              <tr>
                {["Tracking", "Service", "Area", "Customer", "Provider", "Price", "Status", "Created"].map((h) => (
                  <th key={h} className="px-4 py-3 font-semibold">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {data.data.map((b) => (
                <tr key={b._id} className="hover:bg-card">
                  <td className="px-4 py-3 font-semibold"><Link to={`/bookings/${b._id}`} className="hover:underline">{b.trackingNumber}</Link></td>
                  <td className="px-4 py-3">{b.serviceName}</td>
                  <td className="px-4 py-3 capitalize">{b.area}</td>
                  <td className="px-4 py-3">{b.customer?.name}</td>
                  <td className="px-4 py-3">{b.provider?.name || <span className="text-ink/30">None</span>}</td>
                  <td className="px-4 py-3">{money(b.price)}<span className="ml-1 text-[10px] uppercase text-ink/40">{b.paymentStatus}</span></td>
                  <td className="px-4 py-3"><StatusBadge status={b.status} /></td>
                  <td className="px-4 py-3 text-xs text-ink/50">{fmtDate(b.createdAt)}</td>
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
