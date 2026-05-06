import { createContext, useContext, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Info, TriangleAlert, X } from "lucide-react";

const ToastContext = createContext(null);

const toastStyle = {
  success: { icon: CheckCircle2, tone: "border-emerald-400/30 bg-emerald-400/10 text-emerald-100" },
  error: { icon: TriangleAlert, tone: "border-rose-400/30 bg-rose-400/10 text-rose-100" },
  info: { icon: Info, tone: "border-barrel-ember/30 bg-barrel-ember/10 text-barrel-ember" },
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  function dismiss(id) {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }

  function push(message, type = "info") {
    const id = crypto.randomUUID();
    setToasts((current) => [...current, { id, message, type }]);
    window.setTimeout(() => dismiss(id), 3200);
  }

  return (
    <ToastContext.Provider value={{ push, success: (m) => push(m, "success"), error: (m) => push(m, "error"), info: (m) => push(m, "info") }}>
      {children}
      <div className="pointer-events-none fixed right-4 top-24 z-[70] flex w-[min(92vw,360px)] flex-col gap-3">
        <AnimatePresence>
          {toasts.map((toast) => {
            const style = toastStyle[toast.type] || toastStyle.info;
            const Icon = style.icon;
            return (
              <motion.div
                key={toast.id}
                initial={{ opacity: 0, y: -12, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10 }}
                className={`pointer-events-auto glass-panel rounded-lg border p-4 shadow-2xl ${style.tone}`}
              >
                <div className="flex items-start gap-3">
                  <Icon size={18} className="mt-0.5 shrink-0" />
                  <p className="flex-1 text-sm leading-6">{toast.message}</p>
                  <button type="button" onClick={() => dismiss(toast.id)} className="text-current/70 transition hover:text-current">
                    <X size={16} />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const value = useContext(ToastContext);
  if (!value) throw new Error("useToast must be used within ToastProvider");
  return value;
}

