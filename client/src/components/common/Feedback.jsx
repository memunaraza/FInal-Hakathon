import { AlertCircle, Inbox } from "lucide-react";

export function SkeletonCard({ rows = 3 }) {
  return (
    <div className="citrus-card p-5 animate-pulse space-y-3">
      <div className="h-4 w-1/3 bg-[#DADDD3]" />
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="h-3 w-full bg-[#DADDD3]/60" />
      ))}
    </div>
  );
}

export function SkeletonTable({ rows = 5 }) {
  return (
    <div className="citrus-card overflow-hidden animate-pulse">
      <div className="h-10 bg-[#171917]/10 border-b border-[#DADDD3]" />
      <div className="divide-y divide-[#DADDD3]">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="flex items-center gap-4 p-4">
            <div className="h-3 w-24 bg-[#DADDD3]" />
            <div className="h-3 flex-1 bg-[#DADDD3]/70" />
            <div className="h-3 w-20 bg-[#DADDD3]" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function ErrorBanner({ message, onRetry }) {
  if (!message) return null;
  return (
    <div className="border border-[#D94C4C] bg-[#D94C4C]/10 px-4 py-3 text-sm text-[#9e2727] flex items-center justify-between gap-3">
      <div className="flex items-center gap-2.5">
        <AlertCircle className="w-4 h-4 shrink-0 text-[#D94C4C]" />
        <span>{message}</span>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="text-xs font-semibold uppercase tracking-wider underline hover:no-underline shrink-0"
        >
          Retry
        </button>
      )}
    </div>
  );
}

export function EmptyState({ title, description, action, icon: Icon = Inbox }) {
  return (
    <div className="citrus-card p-10 text-center flex flex-col items-center justify-center">
      <div className="w-12 h-12 bg-[#F4F3EB] border border-[#DADDD3] flex items-center justify-center mb-4">
        <Icon className="w-5 h-5 text-[#30352F]" />
      </div>
      <h3 className="font-display text-lg font-semibold text-[#171917]">{title}</h3>
      {description && (
        <p className="mt-1.5 max-w-md text-sm text-[#30352F]">{description}</p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
