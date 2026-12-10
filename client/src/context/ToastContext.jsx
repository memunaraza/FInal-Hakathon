import { createContext, useCallback, useContext, useMemo, useState } from "react";

const ToastContext = createContext(null);
export const useToast = () => useContext(ToastContext);

const STYLE = {
  success: "toast-success",
  error: "toast-error",
  info: "toast-info",
};

export function ToastProvider({ children }) {
  const [items, setItems] = useState([]);

  const push = useCallback((type, text) => {
    const id = Math.random().toString(36).slice(2);
    setItems((prev) => [...prev, { id, type, text }]);
    setTimeout(() => setItems((prev) => prev.filter((t) => t.id !== id)), 4500);
  }, []);

  const toast = useMemo(
    () => ({
      success: (t) => push("success", t),
      error: (t) => push("error", t),
      info: (t) => push("info", t),
    }),
    [push]
  );

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div className="fixed bottom-4 right-4 z-50 flex w-80 max-w-[calc(100vw-2rem)] flex-col gap-2 print:hidden">
        {items.map((t) => (
          <div key={t.id} className={`rounded-xl border px-4 py-3 text-sm shadow-lg ${STYLE[t.type]}`}>
            {t.text}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
