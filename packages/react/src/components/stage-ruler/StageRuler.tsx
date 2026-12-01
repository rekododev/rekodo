import * as React from "react";
import { cn } from "../../theme/utils";

export type StageRulerDotColor =
  | "emerald"
  | "violet"
  | "rose"
  | "amber"
  | "sky"
  | "zinc";

const DOT_CLASSES: Record<StageRulerDotColor, string> = {
  emerald: "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]",
  violet: "bg-violet-500 shadow-[0_0_8px_rgba(139,92,246,0.5)]",
  rose: "bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.5)]",
  amber: "bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.5)]",
  sky: "bg-sky-500 shadow-[0_0_8px_rgba(14,165,233,0.5)]",
  zinc: "bg-zinc-500",
};

const TEXT_CLASSES: Record<StageRulerDotColor, string> = {
  emerald: "text-emerald-500",
  violet: "text-violet-400",
  rose: "text-rose-500",
  amber: "text-amber-500",
  sky: "text-sky-400",
  zinc: "text-zinc-400",
};

export interface StageRulerProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Leading section title or telemetry label (e.g. "SIDE_A", "ECHO_FIELD"). */
  title: string;
  /** LED dot status color. */
  accent?: StageRulerDotColor;
  /** Whether the leading status dot pulses. */
  pulse?: boolean;
  /** Trailing metadata string or custom ReactNode (e.g. "24 SHARDS // 01:24 JST"). */
  meta?: React.ReactNode;
}

/**
 * Architectural live-house ruler divider with an LED status dot,
 * heavy tracked title, hairline horizontal rule, and trailing timestamp/meta.
 */
export const StageRuler = React.forwardRef<HTMLDivElement, StageRulerProps>(
  (
    {
      className,
      title,
      accent = "emerald",
      pulse = true,
      meta,
      ...props
    },
    ref
  ) => {
    return (
      <div
        ref={ref}
        className={cn(
          "flex items-center gap-3 sm:gap-4 py-3 select-none w-full",
          className
        )}
        {...props}
      >
        <div className="flex items-center gap-2 shrink-0">
          <span
            aria-hidden="true"
            className={cn(
              "h-1.5 w-1.5 rounded-full shrink-0",
              DOT_CLASSES[accent],
              pulse && "animate-pulse"
            )}
          />
          <span
            className={cn(
              "text-[10px] font-black uppercase tracking-widest italic leading-none",
              TEXT_CLASSES[accent]
            )}
          >
            {title}
          </span>
        </div>

        <div className="flex-1 h-px bg-zinc-200 dark:bg-zinc-800" />

        {meta && (
          <div className="shrink-0 font-mono text-[10px] text-zinc-500 dark:text-zinc-500 uppercase tracking-wider">
            {meta}
          </div>
        )}
      </div>
    );
  }
);

StageRuler.displayName = "StageRuler";
