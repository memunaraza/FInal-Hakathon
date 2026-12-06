import { ChevronLeft, ChevronRight } from "lucide-react";

export default function Pagination({ pagination, onPageChange }) {
  if (!pagination || pagination.pages <= 1) return null;
  const { page, pages, total } = pagination;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#DADDD3] text-xs">
      <p className="text-[#30352F] font-medium">
        Page <span className="font-mono font-semibold text-[#171917]">{page}</span> of{" "}
        <span className="font-mono font-semibold text-[#171917]">{pages}</span>{" "}
        <span className="text-[#9A9E96]">({total} total)</span>
      </p>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          className="inline-flex items-center gap-1 border border-[#DADDD3] bg-white px-3 py-1.5 font-semibold uppercase tracking-wider text-[#171917] hover:border-[#171917] disabled:opacity-40 disabled:pointer-events-none"
        >
          <ChevronLeft className="w-3.5 h-3.5" /> Prev
        </button>
        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= pages}
          className="inline-flex items-center gap-1 border border-[#DADDD3] bg-white px-3 py-1.5 font-semibold uppercase tracking-wider text-[#171917] hover:border-[#171917] disabled:opacity-40 disabled:pointer-events-none"
        >
          Next <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
