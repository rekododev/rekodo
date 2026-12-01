import * as React from "react";
import { createPortal } from "react-dom";
import { cn } from "../../theme/utils";

export interface ToastData {
  id: string;
  title?: string;
  description?: string;
  variant?: "default" | "success" | "warning" | "danger" | "info";
  duration?: number;
}

type ToastListener = (toasts: ToastData[]) => void;
let toastsState: ToastData[] = [];
const listeners: Set<ToastListener> = new Set();

function emit() {
  listeners.forEach((listener) => listener([...toastsState]));
}

export const toast = {
  show(opts: Omit<ToastData, "id">) {
    const id = Math.random().toString(36).substring(2, 9);
    const item: ToastData = { id, duration: 4000, ...opts };
    toastsState = [...toastsState, item];
    emit();

    if (item.duration && item.duration > 0) {
      setTimeout(() => {
        toast.dismiss(id);
      }, item.duration);
    }
    return id;
  },
  success(title: string, description?: string) {
    return toast.show({ title, description, variant: "success" });
  },
  error(title: string, description?: string) {
    return toast.show({ title, description, variant: "danger" });
  },
  warning(title: string, description?: string) {
    return toast.show({ title, description, variant: "warning" });
  },
  info(title: string, description?: string) {
    return toast.show({ title, description, variant: "info" });
  },
  dismiss(id: string) {
    toastsState = toastsState.filter((t) => t.id !== id);
    emit();
  },
};

const iconMap = {
  success: (
    <svg className="h-4 w-4 shrink-0 text-emerald-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  ),
  danger: (
    <svg className="h-4 w-4 shrink-0 text-rose-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <line x1="15" x2="9" y1="9" y2="15" />
      <line x1="9" x2="15" y1="9" y2="15" />
    </svg>
  ),
  warning: (
    <svg className="h-4 w-4 shrink-0 text-amber-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
      <line x1="12" x2="12" y1="9" y2="13" />
      <line x1="12" x2="12.01" y1="17" y2="17" />
    </svg>
  ),
  info: (
    <svg className="h-4 w-4 shrink-0 text-blue-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <line x1="12" x2="12" y1="16" y2="12" />
      <line x1="12" x2="12.01" y1="8" y2="8" />
    </svg>
  ),
  default: (
    <span className="h-2 w-2 rounded-full bg-violet-500 shadow-[0_0_8px_rgba(139,92,246,0.6)]" />
  ),
};

export function Toaster({
  position = "bottom-right",
}: {
  position?: "bottom-right" | "bottom-left" | "top-right" | "top-left" | "bottom-center";
}) {
  const [toasts, setToasts] = React.useState<ToastData[]>([]);

  React.useEffect(() => {
    listeners.add(setToasts);
    return () => {
      listeners.delete(setToasts);
    };
  }, []);

  if (typeof document === "undefined") return null;

  const posClass =
    position === "bottom-right"
      ? "bottom-4 right-4 items-end"
      : position === "bottom-left"
      ? "bottom-4 left-4 items-start"
      : position === "top-right"
      ? "top-4 right-4 items-end"
      : position === "top-left"
      ? "top-4 left-4 items-start"
      : "bottom-4 left-1/2 -translate-x-1/2 items-center";

  return createPortal(
    <div
      aria-live="polite"
      className={cn(
        "pointer-events-none fixed z-[99999] flex flex-col gap-2 max-w-sm w-full p-2",
        posClass
      )}
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          className="pointer-events-auto flex w-full items-start gap-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white/95 dark:bg-zinc-900/95 p-3.5 shadow-xl shadow-black/15 dark:shadow-black/50 backdrop-blur-xl animate-in fade-in-50 slide-in-from-bottom-2 duration-200"
        >
          <div className="pt-0.5">{iconMap[t.variant ?? "default"]}</div>
          <div className="flex-1 min-w-0 space-y-0.5">
            {t.title && (
              <h5 className="font-mono text-xs font-semibold uppercase tracking-wider text-zinc-900 dark:text-zinc-100">
                {t.title}
              </h5>
            )}
            {t.description && (
              <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                {t.description}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => toast.dismiss(t.id)}
            aria-label="Dismiss toast"
            className="rounded p-0.5 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 cursor-pointer"
          >
            <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" x2="6" y1="6" y2="18" />
              <line x1="6" x2="18" y1="6" y2="18" />
            </svg>
          </button>
        </div>
      ))}
    </div>,
    document.body
  );
}
