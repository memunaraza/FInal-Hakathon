import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { CATEGORY_LABEL, STATUSES } from "../../lib/constants";
import { fmtDate, money } from "../../lib/format";
import { useFetch } from "../../lib/useFetch";
import { usePollingRefresh } from "../../context/NotificationContext";
import { ErrorBox, Loading, PageHeader, StatusBadge } from "../../components/ui";

function Stat({ label, value, note, to }) {
  const content = (
    <>
      <p className="eyebrow">{label}</p>
      <p className="mt-3 text-3xl font-semibold tracking-tight">{value}</p>
      {note && <p className="mt-1 text-xs text-ink/50">{note}</p>}
    </>
  );
  return to ? <Link to={to} className="card block transition hover:border-sage/50">{content}</Link> : <article className="card">{content}</article>;
}

const chartProps = {
  margin: { top: 8, right: 12, bottom: 4, left: 0 },
};
const tickStyle = { fill: "rgb(var(--color-muted))", fontSize: 10 };
const tooltipStyle = { backgroundColor: "rgb(var(--color-surface))", border: "1px solid rgb(var(--color-line))", borderRadius: 8, color: "rgb(var(--color-ink))" };

export default function Dashboard() {
  const [range, setRange] = useState({ from: "", to: "" });
  const params = { from: range.from || undefined, to: range.to || undefined };
  const { data, loading, error, reload } = useFetch("/admin/stats", params);
  const { data: recent, loading: recentLoading, error: recentError } = useFetch("/admin/bookings", { page: 1, limit: 6, sort: "-createdAt" });
  usePollingRefresh(reload);

  const statusRows = data ? STATUSES.map((status) => ({ status, bookings: data.bookingsByStatus[status] || 0 })) : [];
  const categoryRows = data ? data.bookingsByCategory.map((row) => ({
    category: CATEGORY_LABEL[row.category] || row.category,
    bookings: row.bookings,
  })) : [];
  const areaRows = data?.bookingsByArea || [];

  return (
    <div>
      <PageHeader eyebrow="Marketplace overview" title="Admin" italic="dashboard">
        <div className="flex flex-wrap items-center gap-2">
          <input type="date" className="input !w-auto" value={range.from} onChange={(event) => setRange({ ...range, from: event.target.value })} aria-label="From date" />
          <span className="text-xs text-ink/40">to</span>
          <input type="date" className="input !w-auto" value={range.to} onChange={(event) => setRange({ ...range, to: event.target.value })} aria-label="To date" />
          {(range.from || range.to) && <button className="btn btn-light" onClick={() => setRange({ from: "", to: "" })}>Clear</button>}
        </div>
      </PageHeader>

      <ErrorBox message={error} />
      {loading && !data && <Loading />}
      {data && (
        <div className="space-y-7">
          <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
            <Stat label="Total customers" value={data.totalCustomers} note="Registered customer accounts" />
            <Stat label="Total providers" value={data.totalProviders} note="Registered provider accounts" />
            <Stat label="Pending applications" value={data.pendingProviderApplications} note="Awaiting review" to="/admin/providers" />
            <Stat label="Total bookings" value={data.totalBookings} note="Within selected date range" />
            <Stat label="Revenue collected" value={money(data.revenue.collected)} note={`Simulated · ${data.revenue.payments} payments`} />
          </section>

          <section className="grid gap-4 xl:grid-cols-2">
            <article className="card">
              <div className="mb-5">
                <p className="eyebrow">Operational overview</p>
                <h2 className="mt-1 text-lg font-semibold">Bookings by status</h2>
              </div>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={statusRows} {...chartProps}>
                    <CartesianGrid vertical={false} stroke="rgb(var(--color-line))" strokeDasharray="3 4" />
                    <XAxis dataKey="status" tick={tickStyle} axisLine={false} tickLine={false} interval={0} angle={-18} textAnchor="end" height={54} />
                    <YAxis allowDecimals={false} tick={tickStyle} axisLine={false} tickLine={false} width={28} />
                    <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "rgb(var(--color-accent) / 0.08)" }} />
                    <Bar dataKey="bookings" name="Bookings" fill="#A3F044" radius={[4, 4, 0, 0]} maxBarSize={38} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </article>
            <article className="card">
              <div className="mb-5">
                <p className="eyebrow">Marketplace demand</p>
                <h2 className="mt-1 text-lg font-semibold">Bookings by category</h2>
              </div>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={categoryRows} {...chartProps}>
                    <CartesianGrid vertical={false} stroke="rgb(var(--color-line))" strokeDasharray="3 4" />
                    <XAxis dataKey="category" tick={tickStyle} axisLine={false} tickLine={false} />
                    <YAxis allowDecimals={false} tick={tickStyle} axisLine={false} tickLine={false} width={28} />
                    <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "rgb(var(--color-accent) / 0.08)" }} />
                    <Bar dataKey="bookings" name="Bookings" fill="#75C92F" radius={[4, 4, 0, 0]} maxBarSize={48} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </article>
          </section>

          <section className="grid gap-4 xl:grid-cols-[0.8fr_1.2fr]">
            <article className="card">
              <p className="eyebrow">Service coverage</p>
              <h2 className="mb-5 mt-1 text-lg font-semibold">Bookings by area</h2>
              {areaRows.length ? (
                <ul className="space-y-4">
                  {areaRows.slice(0, 8).map((area) => {
                    const max = Math.max(...areaRows.map((row) => row.bookings), 1);
                    return (
                      <li key={area.area}>
                        <div className="mb-1 flex justify-between gap-3 text-xs">
                          <span className="capitalize">{area.area}</span>
                          <span className="text-ink/55">{area.bookings} · {money(area.revenue)}</span>
                        </div>
                        <div className="h-1.5 bg-line"><div className="h-1.5 bg-sage" style={{ width: `${Math.max((area.bookings / max) * 100, 2)}%` }} /></div>
                      </li>
                    );
                  })}
                </ul>
              ) : <p className="text-sm text-ink/50">No bookings for this date range.</p>}
              <div className="mt-6 border-t border-line pt-4 text-xs text-ink/55">
                Refunded payments: <b className="text-ink">{money(data.revenue.refunded)}</b>
              </div>
            </article>

            <article className="card overflow-hidden !p-0">
              <div className="flex items-center justify-between border-b border-line px-5 py-4">
                <div><p className="eyebrow">Latest activity</p><h2 className="mt-1 text-lg font-semibold">Recent bookings</h2></div>
                <Link to="/admin/bookings" className="text-xs font-semibold text-sage hover:underline">View all →</Link>
              </div>
              {recentError && <div className="p-4"><ErrorBox message={recentError} /></div>}
              {recentLoading && !recent && <Loading />}
              {recent?.data?.length ? (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[620px] text-left text-sm">
                    <thead className="border-b border-line text-[10px] uppercase tracking-wider text-ink/45">
                      <tr>{["Tracking", "Service", "Customer", "Status", "Date"].map((item) => <th key={item} className="px-4 py-3 font-semibold">{item}</th>)}</tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {recent.data.map((booking) => (
                        <tr key={booking._id} className="hover:bg-card">
                          <td className="px-4 py-3 font-semibold"><Link to={`/bookings/${booking._id}`} className="hover:text-sage">{booking.trackingNumber}</Link></td>
                          <td className="px-4 py-3">{booking.serviceName}</td>
                          <td className="px-4 py-3">{booking.customer?.name || "—"}</td>
                          <td className="px-4 py-3"><StatusBadge status={booking.status} /></td>
                          <td className="px-4 py-3 text-xs text-ink/50">{fmtDate(booking.createdAt)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : recent && <p className="p-6 text-sm text-ink/50">No bookings to show.</p>}
            </article>
          </section>

          <section className="card">
            <p className="eyebrow mb-3">Users by role</p>
            <div className="flex flex-wrap gap-8">
              {Object.entries(data.usersByRole).map(([role, count]) => (
                <Link key={role} to="/admin/users" className="min-w-24">
                  <p className="text-2xl font-semibold">{count}</p>
                  <p className="text-xs capitalize text-ink/55">{role}s</p>
                </Link>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
