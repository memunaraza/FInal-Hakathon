import { STATUS_STYLE, STEPS } from "../lib/constants";
import { fmtDate } from "../lib/format";

export function StatusBadge({ status }) {
  return (
    <span className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${STATUS_STYLE[status] || "border-line bg-paper"}`}>
      {status}
    </span>
  );
}

export function VerifiedBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-sage-light px-2 py-0.5 text-[11px] font-semibold text-sage-dark">
      <svg width="11" height="11" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
        <path d="M10 1l2.4 1.7 2.9-.1 1 2.7 2.4 1.7-.9 2.8.9 2.8-2.4 1.7-1 2.7-2.9-.1L10 19l-2.4-1.7-2.9.1-1-2.7L1.3 13l.9-2.8L1.3 7.4 3.7 5.7l1-2.7 2.9.1L10 1zm-1 11.6l5-5-1.2-1.2L9 10.2 7.2 8.4 6 9.6l3 3z" />
      </svg>
      Verified
    </span>
  );
}

export const Loading = ({ text = "Loading..." }) => (
  <div role="status" aria-label={text} className="mx-auto my-3 max-w-md rounded-2xl border border-line bg-card/70 p-4">
    <span className="sr-only">{text}</span>
    <div aria-hidden="true" className="space-y-3">
      <div className="skeleton h-3 w-1/3 rounded-full" />
      <div className="skeleton h-3 w-4/5 rounded-full" />
      <div className="skeleton h-3 w-3/5 rounded-full" />
    </div>
  </div>
);

export const ErrorBox = ({ message }) =>
  message ? <p role="alert" className="rounded-xl border border-red-300/40 bg-red-50 px-4 py-3 text-sm text-red-700">{message}</p> : null;

export const Empty = ({ text }) => (
  <div className="rounded-2xl border border-dashed border-line bg-card/40 px-5 py-12 text-center text-sm text-ink/55">
    <span aria-hidden="true" className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full border border-line bg-paper text-lg text-sage-dark">—</span>
    {text}
  </div>
);

export function Field({ label, error, children }) {
  return (
    <div>
      {label && <label className="label">{label}</label>}
      {children}
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}

export function PageHeader({ eyebrow, title, italic, children }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        {eyebrow && <p className="eyebrow mb-1">{eyebrow}</p>}
        <h1 className="text-3xl font-semibold tracking-tight">
          {title} {italic && <span className="font-serif font-normal italic text-sage-dark">{italic}</span>}
        </h1>
      </div>
      {children}
    </div>
  );
}

export function Pagination({ pagination, onChange }) {
  if (!pagination || pagination.pages <= 1) return null;
  const { page, pages, total } = pagination;
  return (
    <div className="mt-4 flex items-center justify-between text-xs text-ink/60">
      <span>{total} results</span>
      <div className="flex items-center gap-2">
        <button className="btn btn-light !py-1.5" disabled={page <= 1} onClick={() => onChange(page - 1)}>Prev</button>
        <span>Page {page} / {pages}</span>
        <button className="btn btn-light !py-1.5" disabled={page >= pages} onClick={() => onChange(page + 1)}>Next</button>
      </div>
    </div>
  );
}

export function Modal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-ink/40 p-4 backdrop-blur-sm" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-labelledby="modal-heading" className="w-full max-w-md rounded-2xl border border-line bg-paper p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between">
          <h2 id="modal-heading" className="text-lg font-semibold">{title}</h2>
          <button onClick={onClose} className="text-xl leading-none text-ink/40 hover:text-ink" aria-label="Close">×</button>
        </div>
        {children}
      </div>
    </div>
  );
}

// Horizontal progress of the 5 normal steps
export function Stepper({ status }) {
  if (status === "Cancelled") {
    return <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">This booking was cancelled.</p>;
  }
  const current = STEPS.indexOf(status);
  return (
    <ol className="flex items-start">
      {STEPS.map((s, i) => (
        <li key={s} className="flex flex-1 flex-col items-center text-center">
          <div className="flex w-full items-center">
            <span className={`h-0.5 flex-1 ${i === 0 ? "bg-transparent" : i <= current ? "bg-sage" : "bg-line"}`} />
            <span
              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[10px] font-bold ${
                i <= current ? "border-sage bg-sage text-[#11170c]" : "border-line bg-paper text-ink/40"
              }`}
            >
              {i < current ? "✓" : i + 1}
            </span>
            <span className={`h-0.5 flex-1 ${i === STEPS.length - 1 ? "bg-transparent" : i < current ? "bg-sage" : "bg-line"}`} />
          </div>
          <span className={`mt-1 text-[10px] font-semibold uppercase tracking-wide ${i <= current ? "text-sage-dark" : "text-ink/40"}`}>{s}</span>
        </li>
      ))}
    </ol>
  );
}

// Vertical history (every status change, never edited). items: [{ status, at, by?, note? }]
export function Timeline({ items }) {
  return (
    <ul className="space-y-4">
      {items.map((h, i) => (
        <li key={i} className="flex gap-3">
          <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-sage" />
          <div>
            <p className="text-sm font-semibold">
              {h.status} {h.by && <span className="font-normal text-ink/50">by {h.by}</span>}
            </p>
            <p className="text-xs text-ink/50">{fmtDate(h.at)}</p>
            {h.note && <p className="mt-0.5 text-xs text-ink/70">"{h.note}"</p>}
          </div>
        </li>
      ))}
    </ul>
  );
}
