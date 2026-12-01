import * as React from "react";
import { createPortal } from "react-dom";
import { cn } from "../../theme/utils";

export interface TooltipProps {
  content: React.ReactNode;
  children: React.ReactElement<React.HTMLAttributes<HTMLElement>>;
  side?: "top" | "bottom" | "left" | "right";
  delayMs?: number;
  className?: string;
}

export function Tooltip({
  content,
  children,
  side = "top",
  delayMs = 200,
  className,
}: TooltipProps) {
  const [open, setOpen] = React.useState(false);
  const [coords, setCoords] = React.useState<{ top: number; left: number } | null>(null);
  const triggerRef = React.useRef<HTMLElement | null>(null);
  const tooltipRef = React.useRef<HTMLDivElement | null>(null);
  const timerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const updatePosition = React.useCallback(() => {
    if (!triggerRef.current) return;
    const triggerRect = triggerRef.current.getBoundingClientRect();
    const tooltipRect = tooltipRef.current?.getBoundingClientRect() || {
      width: 80,
      height: 28,
    };

    let top = 0;
    let left = 0;
    const gap = 6;

    if (side === "top") {
      top = triggerRect.top + window.scrollY - tooltipRect.height - gap;
      left = triggerRect.left + window.scrollX + (triggerRect.width - tooltipRect.width) / 2;
    } else if (side === "bottom") {
      top = triggerRect.bottom + window.scrollY + gap;
      left = triggerRect.left + window.scrollX + (triggerRect.width - tooltipRect.width) / 2;
    } else if (side === "left") {
      top = triggerRect.top + window.scrollY + (triggerRect.height - tooltipRect.height) / 2;
      left = triggerRect.left + window.scrollX - tooltipRect.width - gap;
    } else if (side === "right") {
      top = triggerRect.top + window.scrollY + (triggerRect.height - tooltipRect.height) / 2;
      left = triggerRect.right + window.scrollX + gap;
    }

    setCoords({
      top: Math.max(6, top),
      left: Math.max(6, left),
    });
  }, [side]);

  const handleMouseEnter = () => {
    timerRef.current = setTimeout(() => {
      updatePosition();
      setOpen(true);
    }, delayMs);
  };

  const handleMouseLeave = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setOpen(false);
    setCoords(null);
  };

  React.useLayoutEffect(() => {
    if (!open) return;
    updatePosition();
  }, [open, updatePosition]);

  React.useEffect(() => {
    if (!open) return;
    window.addEventListener("scroll", updatePosition, true);
    window.addEventListener("resize", updatePosition);
    return () => {
      window.removeEventListener("scroll", updatePosition, true);
      window.removeEventListener("resize", updatePosition);
    };
  }, [open, updatePosition]);

  return (
    <>
      <span
        ref={(node) => {
          triggerRef.current = node;
        }}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onFocus={handleMouseEnter}
        onBlur={handleMouseLeave}
        className="inline-flex"
      >
        {children}
      </span>
      {open &&
        coords !== null &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={tooltipRef}
            role="tooltip"
            style={{
              position: "absolute",
              top: coords.top,
              left: coords.left,
            }}
            className={cn(
              "z-[99999] pointer-events-none select-none rounded-md border border-zinc-800 bg-zinc-950 px-2 py-1 font-mono text-[10.5px] font-medium tracking-wide text-zinc-200 shadow-md animate-in fade-in-0 zoom-in-95 duration-100",
              className
            )}
          >
            {content}
          </div>,
          document.body
        )}
    </>
  );
}
