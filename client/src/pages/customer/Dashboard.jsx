import { useEffect, useState } from "react";
import { ArrowRight, Bell, CalendarCheck2, ClipboardList, CreditCard, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import api, { getErrorMessage } from "../../lib/api";
import { useAuth } from "../../context/AuthContext";
import { useNotifications } from "../../context/NotificationContext";
import { useFetch } from "../../lib/useFetch";
import { CATEGORY_LABEL, STATUSES } from "../../lib/constants";
import { fmtDate, money } from "../../lib/format";
import BookingCard from "../../components/BookingCard";
import { Empty, ErrorBox, Loading } from "../../components/ui";

const ACTIVE_STATUSES = ["Requested", "Accepted", "On the way", "In Progress"];
const STATUS_ICON = [ClipboardList, CalendarCheck2, CreditCard];

function Metric({ label, value, detail, Icon }) {
  return (
    <article className="card">
      <div className="flex items-start justify-between gap-3">
        <p className="eyebrow">{label}</p>
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-sage-light text-sage-dark"><Icon size={16} aria-hidden="true" /></span>
      </div>
      <p className="mt-4 text-3xl font-semibold tracking-tight">{value}</p>
      <p className="mt-1 text-xs text-ink/50">{detail}</p>
    </article>
  );
}

export default function CustomerDashboard() {
  const { user } = useAuth();
  const { unread } = useNotifications();
  const [summary, setSummary] = useState(null);
  const [summaryError, setSummaryError] = useState("");
  const [summaryLoading, setSummaryLoading] = useState(true);
  const { data: bookings, loading: bookingsLoading, error: bookingsError } = useFetch("/bookings", { page: 1, limit: 4, sort: "-createdAt" });
  const { data: wallet, loading: walletLoading, error: walletError } = useFetch("/wallet", { page: 1, limit: 1 });
  const { data: notifications, loading: notificationsLoading, error: notificationsError } = useFetch("/notifications", { page: 1, limit: 3 });
  const { data: services, loading: servicesLoading, error: servicesError } = useFetch("/services", { page: 1, limit: 3, sort: "-createdAt" });

  useEffect(() => {
    let active = true;
    setSummaryLoading(true);
    setSummaryError("");
    Promise.all([
      api.get("/bookings", { params: { page: 1, limit: 1 } }),
      ...ACTIVE_STATUSES.map((status) => api.get("/bookings", { params: { status, page: 1, limit: 1 } })),
      api.get("/bookings", { params: { status: "Completed", page: 1, limit: 1 } }),
    ])
      .then(([all, ...statusResults]) => {
        if (!active) return;
        const totals = statusResults.map((result) => result.data.pagination?.total || 0);
        setSummary({
          total: all.data.pagination?.total || 0,
          active: totals.slice(0, ACTIVE_STATUSES.length).reduce((sum, total) => sum + total, 0),
          completed: totals[ACTIVE_STATUSES.length] || 0,
        });
      })
      .catch((error) => {
        if (active) setSummaryError(getErrorMessage(error));
      })
      .finally(() => {
        if (active) setSummaryLoading(false);
      });
    return () => { active = false; };
  }, []);

  const metricIcons = STATUS_ICON;

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden border border-line bg-card px-6 py-8 sm:px-9 sm:py-10">
        <div className="pointer-events-none absolute -right-10 -top-20 h-60 w-60 rounded-full bg-sage/10 blur-3xl" />
        <div className="relative flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="eyebrow mb-2">Your Sahulat space</p>
            <h1 className="text-3xl font-semibold sm:text-4xl">Welcome back, <span className="font-serif font-normal italic text-sage">{user?.name?.split(" ")[0] || "there"}.</span></h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-ink/60">Find your next service, keep an eye on requests and return to the details when you need them.</p>
          </div>
          <Link to="/services" className="btn btn-sage">Find a service <ArrowRight size={15} aria-hidden="true" /></Link>
        </div>
      </section>

      <ErrorBox message={summaryError} />
      <ErrorBox message={walletError} />
      {summaryLoading && !summary && <Loading text="Loading your booking overview…" />}
      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Metric label="Wallet balance" value={walletLoading ? "—" : wallet ? money(wallet.balance) : "—"} detail="Available to pay for bookings" Icon={CreditCard} />
        <Metric label="Total bookings" value={summary ? summary.total : "—"} detail="All bookings in your account" Icon={metricIcons[0]} />
        <Metric label="Active bookings" value={summary ? summary.active : "—"} detail="Requested through in progress" Icon={metricIcons[1]} />
        <Metric label="Completed" value={summary ? summary.completed : "—"} detail="Successfully completed bookings" Icon={metricIcons[2]} />
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.4fr_0.8fr]">
        <div>
          <div className="mb-4 flex items-end justify-between gap-3">
            <div>
              <p className="eyebrow mb-1">Recent activity</p>
              <h2 className="text-xl font-semibold">Your bookings</h2>
            </div>
            <Link to="/bookings" className="text-xs font-semibold text-sage hover:underline">View all →</Link>
          </div>
          {bookingsError && <ErrorBox message={bookingsError} />}
          {bookingsLoading && !bookings && <Loading />}
          {bookings && bookings.data.length === 0 && <Empty text="Your bookings will appear here after you request a service." />}
          <div className="space-y-3">
            {bookings?.data.map((booking) => <BookingCard key={booking._id} booking={booking} />)}
          </div>
        </div>

        <aside className="space-y-5">
          <div className="card">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <p className="eyebrow mb-1">Inbox</p>
                <h2 className="text-lg font-semibold">Notifications</h2>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-sage-light px-3 py-1 text-xs font-bold text-sage-dark"><Bell size={13} /> {unread} unread</span>
            </div>
            <ErrorBox message={notificationsError} />
            {notificationsLoading && !notifications ? (
              <p className="text-sm text-ink/50">Loading notifications…</p>
            ) : notifications?.data?.length ? (
              <ul className="divide-y divide-line">
                {notifications.data.map((item) => (
                  <li key={item._id} className="py-3 first:pt-0 last:pb-0">
                    <Link to={item.booking ? `/bookings/${item.booking}` : "/notifications"} className="block hover:text-sage">
                      <p className="text-sm font-semibold">{item.title}</p>
                      <p className="mt-1 line-clamp-2 text-xs leading-5 text-ink/55">{item.message}</p>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : <p className="text-sm text-ink/50">No notifications yet.</p>}
            <Link to="/notifications" className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-sage hover:underline">Open inbox <ArrowRight size={13} /></Link>
          </div>
          <div className="border border-line bg-sage-light/50 p-5">
            <Sparkles size={17} className="text-sage-dark" aria-hidden="true" />
            <h3 className="mt-3 font-semibold">Keep the details together</h3>
            <p className="mt-1 text-xs leading-5 text-ink/60">Your booking status, payment receipt and service information stay connected in your account.</p>
            <Link to="/bookings" className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-sage-dark hover:underline">See booking history <ArrowRight size={13} /></Link>
          </div>
        </aside>
      </section>

      <section>
        <div className="mb-4 flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow mb-1">Browse the marketplace</p>
            <h2 className="text-xl font-semibold">Services available to you</h2>
          </div>
          <Link to="/services" className="text-xs font-semibold text-sage hover:underline">All services →</Link>
        </div>
        <ErrorBox message={servicesError} />
        {servicesLoading && !services ? (
          <Loading />
        ) : services?.data?.length ? (
          <div className="grid gap-3 md:grid-cols-3">
            {services.data.map((service) => (
              <Link key={service._id} to={`/services/${service._id}?search=${encodeURIComponent(service.name)}`} state={{ service }} className="card transition hover:border-sage/50">
                <p className="eyebrow">{CATEGORY_LABEL[service.category]}</p>
                <h3 className="mt-2 font-semibold">{service.name}</h3>
                <p className="mt-2 line-clamp-2 text-xs leading-5 text-ink/55">{service.description}</p>
                <p className="mt-4 text-sm font-bold">{money(service.basePrice)}</p>
              </Link>
            ))}
          </div>
        ) : services && <Empty text="No services are available right now." />}
      </section>

      {summary && (
        <p className="text-[11px] text-ink/40">
          Booking totals are calculated from the current status records: {STATUSES.filter((status) => status !== "Cancelled").join(", ")}.
        </p>
      )}
    </div>
  );
}
