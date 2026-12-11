import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useParams } from "react-router-dom";
import api, { getErrorMessage } from "../lib/api";
import { CATEGORY_LABEL, TRANSITIONS } from "../lib/constants";
import { fmtDate, money } from "../lib/format";
import { useFetch } from "../lib/useFetch";
import { useAuth } from "../context/AuthContext";
import { usePollingRefresh } from "../context/NotificationContext";
import { useToast } from "../context/ToastContext";
import { ErrorBox, Field, Loading, Modal, StatusBadge, Stepper, Timeline, VerifiedBadge } from "../components/ui";

const newKey = () =>
  (globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`).replace(/[^A-Za-z0-9_-]/g, "");

function ReviewForm({ bookingId, onDone }) {
  const toast = useToast();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ defaultValues: { rating: "5" } });

  const onSubmit = async (v) => {
    try {
      await api.post(`/bookings/${bookingId}/review`, { rating: Number(v.rating), comment: v.comment });
      toast.success("Thanks for your review");
      onDone();
    } catch (e) {
      toast.error(getErrorMessage(e));
      if (e?.response?.status === 409) onDone();
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-3 border-t border-line pt-4">
      <p className="text-sm font-semibold">Rate this service</p>
      <Field label="Rating" error={errors.rating?.message}>
        <select className="input" {...register("rating")}>
          {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} / 5</option>)}
        </select>
      </Field>
      <Field label="Comment (optional)" error={errors.comment?.message}>
        <textarea rows={2} className="input" {...register("comment", { maxLength: { value: 500, message: "Max 500 characters" } })} />
      </Field>
      <button className="btn btn-sage" disabled={isSubmitting}>Submit review</button>
    </form>
  );
}

export default function BookingDetail() {
  const { id } = useParams();
  const { user, refreshUser } = useAuth();
  const toast = useToast();
  const { data, loading, error, reload } = useFetch(`/bookings/${id}`);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [reviewed, setReviewed] = useState(false);
  const [cancelConfirmationOpen, setCancelConfirmationOpen] = useState(false);
  const payKey = useRef(null);

  usePollingRefresh(reload);

  if (loading && !data) return <Loading />;
  if (error && !data) return <ErrorBox message={error} />;
  if (!data) return null;

  const { booking: b, history, providerInfo } = data;
  const isCustomer = user.role === "customer";
  const actions = Object.entries(TRANSITIONS[b.status] || {})
    .filter(([to, roles]) => roles.includes(user.role) && to !== "Accepted") // accepting happens on the Jobs page
    .map(([to]) => to);

  const saveStatus = async (to) => {
    setBusy(true);
    try {
      await api.patch(`/bookings/${id}/status`, { status: to, note: note || undefined });
      toast.success(`Status changed to "${to}"`);
      setNote("");
      reload();
      if (isCustomer) refreshUser();
    } catch (e) {
      toast.error(getErrorMessage(e));
      reload();
    } finally {
      setBusy(false);
    }
  };

  const changeStatus = (to) => {
    if (to === "Cancelled") {
      setCancelConfirmationOpen(true);
      return;
    }
    saveStatus(to);
  };

  // The same Idempotency-Key is reused for retries of one payment attempt (for example after a network error),
  // so the server can never charge twice. After a definite answer from the server, the next attempt gets a new key.
  const pay = async () => {
    setBusy(true);
    if (!payKey.current) payKey.current = newKey();
    try {
      const res = await api.post(`/bookings/${id}/pay`, null, { headers: { "Idempotency-Key": payKey.current } });
      payKey.current = null;
      toast.success(res.headers["idempotent-replay"] ? "This payment was already completed" : "Payment successful");
      await refreshUser();
      reload();
    } catch (e) {
      const status = e?.response?.status;
      if (status && status < 500) payKey.current = null;
      toast.error(getErrorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  const rows = [
    ["Service", `${b.serviceName} (${CATEGORY_LABEL[b.category]})`],
    ["Area", b.area],
    ...(b.address ? [["Address", b.address]] : []),
    ["Scheduled", fmtDate(b.scheduledAt)],
    ...(b.notes ? [["Notes", b.notes]] : []),
    ["Customer", b.customer?.name],
  ];

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div>
          <Link to={user.role === "admin" ? "/admin/bookings" : user.role === "provider" ? "/provider/jobs" : "/bookings"} className="text-xs font-semibold text-sage-dark hover:underline">
            &larr; Back
          </Link>
          <h1 className="mt-1 text-3xl font-semibold">{b.trackingNumber}</h1>
        </div>
        <StatusBadge status={b.status} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="space-y-6">
          <div className="card"><Stepper status={b.status} /></div>

          <div className="card">
            <dl className="space-y-3 text-sm">
              {rows.map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 border-b border-line pb-2">
                  <dt className="text-ink/50">{k}</dt>
                  <dd className="text-right font-medium">{v}</dd>
                </div>
              ))}
              <div className="flex justify-between gap-4 border-b border-line pb-2">
                <dt className="text-ink/50">Provider</dt>
                <dd className="flex flex-wrap items-center justify-end gap-2 text-right font-medium">
                  {b.provider ? (
                    <>
                      {b.provider.name}
                      {providerInfo?.verified && <VerifiedBadge />}
                      {providerInfo?.rating && <span className="text-xs text-ink/50">★ {providerInfo.rating} ({providerInfo.ratingCount})</span>}
                    </>
                  ) : (
                    <span className="text-ink/40">Waiting for a provider</span>
                  )}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-ink/50">Price</dt>
                <dd className="font-semibold">{money(b.price)} <span className="ml-1 text-xs font-normal uppercase text-ink/50">{b.paymentStatus}</span></dd>
              </div>
            </dl>
          </div>

          {/* ACTIONS */}
          {(actions.length > 0 || isCustomer) && (
            <div className="card space-y-4">
              <p className="eyebrow">Actions</p>

              {isCustomer && b.paymentStatus === "unpaid" && b.status !== "Cancelled" && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-cream p-4">
                  <div>
                    <p className="text-sm font-semibold">Pay {money(b.price)} from your wallet</p>
                    <p className="text-xs text-ink/60">Balance: {money(user.walletBalance)}</p>
                  </div>
                  <div className="flex gap-2">
                    {user.walletBalance < b.price && <Link to="/wallet" className="btn btn-light">Top up</Link>}
                    <button className="btn btn-dark" disabled={busy} onClick={pay}>Pay now</button>
                  </div>
                </div>
              )}
              {isCustomer && b.paymentStatus !== "unpaid" && (
                <Link to={`/bookings/${id}/receipt`} className="btn btn-light inline-flex">View receipt</Link>
              )}

              {actions.length > 0 && (
                <div className="space-y-3">
                  <input className="input" placeholder="Note (optional)" value={note} maxLength={200} onChange={(e) => setNote(e.target.value)} />
                  <div className="flex flex-wrap gap-2">
                    {actions.map((to) => (
                      <button key={to} disabled={busy} onClick={() => changeStatus(to)} className={`btn ${to === "Cancelled" ? "btn-danger" : "btn-sage"}`}>
                        {to === "Cancelled" ? "Cancel booking" : `Mark: ${to}`}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {isCustomer && b.status === "Completed" && !reviewed && <ReviewForm bookingId={id} onDone={() => setReviewed(true)} />}
              {isCustomer && reviewed && <p className="text-sm text-emerald-700">Review saved.</p>}
            </div>
          )}
        </div>

        <div className="card h-fit">
          <p className="eyebrow mb-4">Status history</p>
          <Timeline items={history.map((h) => ({ status: h.to, at: h.createdAt, by: h.actorRole, note: h.note }))} />
          <p className="mt-4 text-[11px] text-ink/40">History is permanent and cannot be edited.</p>
        </div>
      </div>

      {cancelConfirmationOpen && (
        <Modal title="Cancel this booking?" onClose={() => setCancelConfirmationOpen(false)}>
          <p className="text-sm leading-6 text-ink/65">If you have already paid, the amount will be returned to your Sahulat Wallet.</p>
          <div className="mt-6 flex justify-end gap-2">
            <button type="button" className="btn btn-light" disabled={busy} onClick={() => setCancelConfirmationOpen(false)}>Keep booking</button>
            <button
              type="button"
              className="btn btn-danger"
              disabled={busy}
              onClick={() => {
                setCancelConfirmationOpen(false);
                saveStatus("Cancelled");
              }}
            >
              Cancel booking
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
