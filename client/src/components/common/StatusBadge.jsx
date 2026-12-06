const STATUS_STYLES = {
  // Booking statuses
  Requested: "bg-[#E7A93B]/15 text-[#9a6b14] border-[#E7A93B]",
  Accepted: "bg-[#D5FF36] text-[#171917] border-[#171917]",
  "On the way": "bg-[#30352F] text-[#D5FF36] border-[#171917]",
  "In Progress": "bg-[#171917] text-[#D5FF36] border-[#171917]",
  Completed: "bg-[#3A9D66]/15 text-[#226e44] border-[#3A9D66]",
  Cancelled: "bg-[#D94C4C]/15 text-[#9e2727] border-[#D94C4C]",

  // Payment statuses
  paid: "bg-[#3A9D66]/15 text-[#226e44] border-[#3A9D66]",
  unpaid: "bg-[#E7A93B]/15 text-[#9a6b14] border-[#E7A93B]",
  refunded: "bg-[#30352F]/10 text-[#30352F] border-[#9A9E96]",

  // Provider verification statuses
  verified: "bg-[#D5FF36] text-[#171917] border-[#171917]",
  pending: "bg-[#E7A93B]/15 text-[#9a6b14] border-[#E7A93B]",
  rejected: "bg-[#D94C4C]/15 text-[#9e2727] border-[#D94C4C]",
};

export default function StatusBadge({ status, className = "" }) {
  const style =
    STATUS_STYLES[status] ||
    "bg-[#F4F3EB] text-[#30352F] border-[#DADDD3]";

  return (
    <span
      className={`inline-flex items-center gap-1.5 border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider ${style} ${className}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
}
