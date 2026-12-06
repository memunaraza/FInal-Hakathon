import { Bell, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useRealtime } from "../../context/RealtimeContext";

export default function ToastStack() {
  const { toasts, dismissToast } = useRealtime() || { toasts: [], dismissToast: () => {} };

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 w-80 max-w-[calc(100vw-2.5rem)] pointer-events-none no-print">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.18 }}
            className="pointer-events-auto bg-[#171917] text-[#F4F3EB] border border-[#30352F] shadow-citrus-lime p-3.5 flex items-start gap-3"
          >
            <div className="w-7 h-7 bg-[#D5FF36] text-[#171917] flex items-center justify-center shrink-0 mt-0.5">
              <Bell className="w-3.5 h-3.5" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-display text-xs font-semibold uppercase tracking-wider text-[#D5FF36]">
                {t.title}
              </p>
              <p className="text-xs text-[#F4F3EB]/90 mt-0.5 leading-relaxed">
                {t.message}
              </p>
            </div>
            <button
              type="button"
              onClick={() => dismissToast(t.id)}
              className="text-[#9A9E96] hover:text-[#FFFFFF] p-0.5"
              aria-label="Dismiss notification"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
