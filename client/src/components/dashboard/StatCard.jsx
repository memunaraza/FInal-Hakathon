export default function StatCard({
  label,
  value,
  subtext,
  icon: Icon,
  variant = "light",
}) {
  const styles =
    variant === "lime"
      ? "bg-[#D5FF36] text-[#171917] border-[#171917] shadow-citrus"
      : variant === "dark"
      ? "bg-[#171917] text-[#F4F3EB] border-[#171917]"
      : "bg-white text-[#171917] border-[#DADDD3]";

  const labelColor =
    variant === "dark"
      ? "text-[#9A9E96]"
      : variant === "lime"
      ? "text-[#171917]/80"
      : "text-[#30352F]";

  return (
    <div className={`border p-5 flex flex-col justify-between gap-3 ${styles}`}>
      <div className="flex items-center justify-between gap-2">
        <span
          className={`text-[11px] font-semibold uppercase tracking-[0.14em] ${labelColor}`}
        >
          {label}
        </span>
        {Icon && (
          <div
            className={`w-8 h-8 flex items-center justify-center border ${
              variant === "dark"
                ? "border-[#30352F] bg-[#30352F] text-[#D5FF36]"
                : variant === "lime"
                ? "border-[#171917] bg-[#171917] text-[#D5FF36]"
                : "border-[#DADDD3] bg-[#F4F3EB] text-[#171917]"
            }`}
          >
            <Icon className="w-4 h-4" />
          </div>
        )}
      </div>

      <div>
        <p className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
          {value}
        </p>
        {subtext && (
          <p className={`text-xs mt-1 ${labelColor}`}>{subtext}</p>
        )}
      </div>
    </div>
  );
}
