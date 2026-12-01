import * as React from "react";
import { createPortal } from "react-dom";
import { cn } from "../../theme/utils";

export type DrawerSide = "right" | "left" | "bottom" | "top";
export type DrawerSize = "sm" | "default" | "lg" | "full";

export interface DrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  side?: DrawerSide;
  size?: DrawerSize;
  title?: string;
  description?: string;
  icon?: React.ReactNode;
  footer?: React.ReactNode;
  showCloseButton?: boolean;
  closeOnOverlayClick?: boolean;
  closeOnEsc?: boolean;
  className?: string;
  children?: React.ReactNode;
}

const horizontalSizes: Record<DrawerSize, string> = {
  sm: "w-full max-w-xs",
  default: "w-full max-w-md",
  lg: "w-full max-w-xl",
  full: "w-full max-w-none",
};

const verticalSizes: Record<DrawerSize, string> = {
  sm: "max-h-[36vh]",
  default: "max-h-[58vh]",
  lg: "max-h-[80vh]",
  full: "h-full max-h-none",
};

export function Drawer({
  open,
  onOpenChange,
  side = "right",
  size = "default",
  title,
  description,
  icon,
  footer,
  showCloseButton = true,
  closeOnOverlayClick = true,
  closeOnEsc = true,
  className,
  children,
}: DrawerProps) {
  const [mounted, setMounted] = React.useState(false);
  const [visible, setVisible] = React.useState(false);
  const titleId = React.useId();

  React.useEffect(() => {
    setMounted(true);
  }, []);

  React.useEffect(() => {
    if (!open) {
      setVisible(false);
      return;
    }

    const raf = requestAnimationFrame(() => setVisible(true));
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (closeOnEsc && e.key === "Escape") {
        onOpenChange(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      cancelAnimationFrame(raf);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, closeOnEsc, onOpenChange]);

  if (!mounted || !open || typeof document === "undefined") return null;

  const isHorizontal = side === "left" || side === "right";

  const wrapperAlign =
    side === "right"
      ? "justify-end items-stretch"
      : side === "left"
      ? "justify-start items-stretch"
      : side === "bottom"
      ? "items-end justify-center"
      : "items-start justify-center";

  const panelPosition =
    side === "right"
      ? "h-full border-l rounded-l-2xl"
      : side === "left"
      ? "h-full border-r rounded-r-2xl"
      : side === "bottom"
      ? "w-full border-t rounded-t-2xl"
      : "w-full border-b rounded-b-2xl";

  const hiddenTransform =
    side === "right"
      ? "translate-x-full"
      : side === "left"
      ? "-translate-x-full"
      : side === "bottom"
      ? "translate-y-full"
      : "-translate-y-full";

  return createPortal(
    <div
      className={cn(
        "fixed inset-0 z-50 flex transition-colors duration-200",
        visible ? "bg-black/60 backdrop-blur-sm" : "bg-black/0",
        wrapperAlign
      )}
      onClick={() => {
        if (closeOnOverlayClick) onOpenChange(false);
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        onClick={(e) => e.stopPropagation()}
        className={cn(
          "relative flex flex-col overflow-hidden border-zinc-200 dark:border-zinc-800/90 bg-white dark:bg-zinc-950 text-zinc-950 dark:text-zinc-50 shadow-2xl shadow-black/30 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
          panelPosition,
          isHorizontal ? horizontalSizes[size] : verticalSizes[size],
          visible ? "translate-x-0 translate-y-0" : hiddenTransform,
          className
        )}
      >
        {side === "bottom" && (
          <div className="flex justify-center pt-2.5 pb-1 bg-zinc-50/70 dark:bg-zinc-900/50">
            <span className="h-1 w-10 rounded-full bg-zinc-300 dark:bg-zinc-700" />
          </div>
        )}

        {(title || icon || showCloseButton) && (
          <div className="flex h-12 shrink-0 items-center justify-between border-b border-zinc-200 dark:border-zinc-800/80 bg-zinc-50/70 dark:bg-zinc-900/50 px-5">
            <div className="flex items-center gap-2 min-w-0">
              {icon && (
                <span className="text-violet-600 dark:text-violet-400 shrink-0">
                  {icon}
                </span>
              )}
              {title && (
                <h2
                  id={titleId}
                  className="truncate font-mono text-xs font-semibold uppercase tracking-wider text-zinc-800 dark:text-zinc-200"
                >
                  {title}
                </h2>
              )}
            </div>
            {showCloseButton && (
              <button
                type="button"
                onClick={() => onOpenChange(false)}
                aria-label="Close drawer"
                className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-200/70 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 transition-colors cursor-pointer"
              >
                <svg
                  className="h-4 w-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <line x1="18" x2="6" y1="6" y2="18" />
                  <line x1="6" x2="18" y1="6" y2="18" />
                </svg>
              </button>
            )}
          </div>
        )}

        <div className="flex-1 overflow-y-auto rkd-scrollbar p-5">
          {description && (
            <p className="mb-4 text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">
              {description}
            </p>
          )}
          {children}
        </div>

        {footer && (
          <div className="flex shrink-0 items-center justify-end gap-2.5 border-t border-zinc-200 dark:border-zinc-800/80 bg-zinc-50/60 dark:bg-zinc-900/40 px-5 py-3.5">
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}
