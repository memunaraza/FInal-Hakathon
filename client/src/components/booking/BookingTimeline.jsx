import { motion } from "framer-motion";
import { Check, XCircle, Clock } from "lucide-react";
import { BOOKING_STATUS } from "../../utils/constants";
import { formatDateTime } from "../../utils/formatters";

const PIPELINE_STEPS = [
  BOOKING_STATUS.REQUESTED,
  BOOKING_STATUS.ACCEPTED,
  BOOKING_STATUS.ON_THE_WAY,
  BOOKING_STATUS.IN_PROGRESS,
  BOOKING_STATUS.COMPLETED,
];

export default function BookingTimeline({ currentStatus, history = [] }) {
  const isCancelled = currentStatus === BOOKING_STATUS.CANCELLED;
  const currentIdx = PIPELINE_STEPS.indexOf(currentStatus);

  return (
    <div className="space-y-6">
      {/* Visual 5-Stage Progress Bar */}
      <div className="citrus-card p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-display text-xs font-bold uppercase tracking-[0.16em] text-[#30352F]">
            Live Dispatch Progress
          </h3>
          {isCancelled && (
            <span className="inline-flex items-center gap-1.5 bg-[#D94C4C]/15 border border-[#D94C4C] text-[#9e2727] px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider">
              <XCircle className="w-3.5 h-3.5" /> Cancelled
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
          {PIPELINE_STEPS.map((step, idx) => {
            const completed = !isCancelled && currentIdx >= idx;
            const active = !isCancelled && currentIdx === idx;
            return (
              <motion.div
                key={step}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                className={`border p-3 transition ${
                  active
                    ? "bg-[#D5FF36] border-[#171917] text-[#171917] shadow-citrus-sm"
                    : completed
                    ? "bg-[#171917] border-[#171917] text-[#F4F3EB]"
                    : "bg-[#F4F3EB]/60 border-[#DADDD3] text-[#9A9E96]"
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-mono text-[10px] font-bold">
                    0{idx + 1}
                  </span>
                  {completed ? (
                    <Check
                      className={`w-3.5 h-3.5 ${
                        active ? "text-[#171917]" : "text-[#D5FF36]"
                      }`}
                    />
                  ) : (
                    <Clock className="w-3.5 h-3.5 opacity-50" />
                  )}
                </div>
                <p className="font-display text-xs font-bold uppercase tracking-wider">
                  {step}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Append-only Audit History */}
      {history.length > 0 && (
        <div className="citrus-card p-5">
          <h3 className="font-display text-xs font-bold uppercase tracking-[0.16em] text-[#30352F] mb-4">
            Status History Log
          </h3>
          <div className="relative pl-5 border-l-2 border-[#DADDD3] space-y-4">
            {history.map((item, idx) => (
              <div key={item._id || idx} className="relative">
                <span
                  className={`absolute -left-[25px] top-1 w-3 h-3 border border-[#171917] ${
                    idx === history.length - 1 ? "bg-[#D5FF36]" : "bg-[#171917]"
                  }`}
                />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-display text-sm font-bold text-[#171917]">
                      {item.to || item.status}
                    </span>
                    {item.actorRole && (
                      <span className="text-[10px] font-mono uppercase tracking-wider bg-[#F4F3EB] border border-[#DADDD3] px-1.5 py-0.5 text-[#30352F]">
                        by {item.actorRole}
                      </span>
                    )}
                  </div>
                  <span className="font-mono text-[11px] text-[#9A9E96]">
                    {formatDateTime(item.createdAt || item.at)}
                  </span>
                </div>
                {item.note && (
                  <p className="text-xs text-[#30352F] mt-1">{item.note}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
