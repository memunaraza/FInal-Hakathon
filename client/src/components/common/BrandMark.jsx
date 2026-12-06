import { Link } from "react-router-dom";

export function BrandIcon({ className = "w-8 h-8", inverted = false }) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect
        width="36"
        height="36"
        fill={inverted ? "#D5FF36" : "#171917"}
      />
      {/* Architectural S-inspired geometric mark */}
      <path
        d="M11 10H25V14.5H15.5V16.25H25V26H11V21.5H20.5V19.75H11V10Z"
        fill={inverted ? "#171917" : "#D5FF36"}
      />
    </svg>
  );
}

export default function BrandMark({
  to = "/",
  theme = "dark",
  showTagline = false,
  size = "md",
}) {
  const textColor = theme === "dark" ? "text-[#F4F3EB]" : "text-[#171917]";
  const dotColor = theme === "dark" ? "text-[#D5FF36]" : "text-[#171917]";
  const subColor = theme === "dark" ? "text-[#9A9E96]" : "text-[#30352F]";
  const sizeClass =
    size === "lg"
      ? "text-2xl"
      : size === "sm"
      ? "text-base"
      : "text-xl";

  return (
    <Link to={to} className="inline-flex items-center gap-2.5 group select-none">
      <BrandIcon
        className={size === "lg" ? "w-9 h-9" : size === "sm" ? "w-7 h-7" : "w-8 h-8"}
        inverted={theme === "dark"}
      />
      <div className="flex flex-col leading-none">
        <span
          className={`font-display font-bold tracking-tight uppercase ${sizeClass} ${textColor}`}
        >
          SAHULAT<span className={dotColor}>.</span>
        </span>
        {showTagline && (
          <span className={`text-[10px] uppercase tracking-[0.16em] mt-0.5 ${subColor}`}>
            Everyday Help. Reimagined.
          </span>
        )}
      </div>
    </Link>
  );
}
