import * as React from "react";
import { tv, type VariantProps } from "tailwind-variants";
import { cn } from "../../theme/utils";

export const progressBarTrackVariants = tv({
  base: "relative w-full overflow-hidden border border-zinc-200 dark:border-zinc-800/90 bg-zinc-100 dark:bg-zinc-950",
  variants: {
    variant: {
      default: "rounded-full",
      striped: "rounded-full",
      brutalist: "rounded-none border-zinc-900 dark:border-zinc-700 bg-zinc-950",
      poster:
        "rounded-none -skew-x-12 border-2 border-zinc-950 dark:border-zinc-100 bg-zinc-950 shadow-[5px_5px_0px_#18181b] dark:shadow-[5px_5px_0px_#000000]",
      segmented: "border-transparent bg-transparent dark:bg-transparent overflow-visible",
    },
    size: {
      sm: "h-1.5",
      default: "h-2.5",
      lg: "h-3.5",
    },
  },
  compoundVariants: [
    {
      variant: "poster",
      size: "sm",
      class: "h-4",
    },
    {
      variant: "poster",
      size: "default",
      class: "h-6",
    },
    {
      variant: "poster",
      size: "lg",
      class: "h-8",
    },
  ],
  defaultVariants: {
    variant: "default",
    size: "default",
  },
});

const accentFillClasses = {
  violet: "bg-violet-500 shadow-[0_0_12px_rgba(139,92,246,0.45)]",
  zinc: "bg-zinc-900 dark:bg-zinc-100",
  emerald: "bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.4)]",
  amber: "bg-amber-500 shadow-[0_0_12px_rgba(245,158,11,0.4)]",
  rose: "bg-rose-500 shadow-[0_0_12px_rgba(244,63,94,0.45)]",
} as const;

const accentSegmentClasses = {
  violet: "bg-violet-500 shadow-[0_0_8px_rgba(139,92,246,0.45)]",
  zinc: "bg-zinc-900 dark:bg-zinc-200",
  emerald: "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)]",
  amber: "bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.4)]",
  rose: "bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.45)]",
} as const;

export type ProgressBarAccent = keyof typeof accentFillClasses;

export interface ProgressBarProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof progressBarTrackVariants> {
  /** Current progress value between 0 and `max`. Ignored when `indeterminate` is true. */
  value?: number;
  /** Maximum value. Defaults to `100`. */
  max?: number;
  /** Renders a continuous sweeping animation for unknown durations. */
  indeterminate?: boolean;
  /** Accent color for the active fill. Defaults to `"violet"`. */
  accent?: ProgressBarAccent;
  /** Optional label displayed above the track on the left. */
  label?: React.ReactNode;
  /** Displays the formatted percentage on the right above the track. */
  showValue?: boolean;
  /** Custom value readout (overrides default percentage when provided). */
  valueLabel?: React.ReactNode;
  /** Number of LED cells when `variant="segmented"`. Defaults to `16`. */
  segments?: number;
}

export const ProgressBar = React.forwardRef<HTMLDivElement, ProgressBarProps>(
  (
    {
      className,
      value = 0,
      max = 100,
      indeterminate = false,
      variant = "default",
      size = "default",
      accent = "violet",
      label,
      showValue = false,
      valueLabel,
      segments = 16,
      ...props
    },
    ref
  ) => {
    const safeMax = max > 0 ? max : 100;
    const clamped = Math.min(Math.max(value, 0), safeMax);
    const percent = Math.round((clamped / safeMax) * 100);
    const activeSegments = Math.round((clamped / safeMax) * segments);

    const hasHeader = Boolean(label) || showValue || Boolean(valueLabel);

    return (
      <div ref={ref} className={cn("w-full space-y-1.5", className)} {...props}>
        {hasHeader && (
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-mono uppercase tracking-wider text-zinc-600 dark:text-zinc-400">
              {label}
            </span>
            {(showValue || valueLabel) && (
              <span className="font-mono tabular-nums text-zinc-900 dark:text-zinc-200">
                {valueLabel ?? (indeterminate ? "..." : `${percent}%`)}
              </span>
            )}
          </div>
        )}

        <div
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={safeMax}
          aria-valuenow={indeterminate ? undefined : clamped}
          aria-busy={indeterminate || undefined}
          className={progressBarTrackVariants({ variant, size })}
        >
          {variant === "segmented" ? (
            <div className="flex h-full w-full items-center gap-1">
              {Array.from({ length: segments }).map((_, idx) => {
                const isActive = !indeterminate && idx < activeSegments;
                return (
                  <span
                    key={idx}
                    className={cn(
                      "h-full flex-1 rounded-[2px] transition-all duration-200",
                      isActive
                        ? accentSegmentClasses[accent]
                        : "bg-zinc-200 dark:bg-zinc-900 border border-zinc-300/60 dark:border-zinc-800/80",
                      indeterminate && "animate-pulse bg-violet-500/40"
                    )}
                    style={
                      indeterminate
                        ? { animationDelay: `${(idx % 6) * 100}ms` }
                        : undefined
                    }
                  />
                );
              })}
            </div>
          ) : (
            <div
              className={cn(
                "h-full transition-all duration-300 ease-out",
                variant === "brutalist" || variant === "poster" ? "rounded-none" : "rounded-full",
                accentFillClasses[accent],
                variant === "striped" &&
                  "bg-[length:16px_16px] bg-[linear-gradient(135deg,rgba(255,255,255,0.22)_25%,transparent_25%,transparent_50%,rgba(255,255,255,0.22)_50%,rgba(255,255,255,0.22)_75%,transparent_75%,transparent)]",
                variant === "poster" &&
                  "bg-[length:28px_28px] bg-[repeating-linear-gradient(115deg,rgba(255,255,255,0.28)_0px,rgba(255,255,255,0.28)_10px,transparent_10px,transparent_20px)]"
              )}
              style={
                indeterminate
                  ? {
                      width: "45%",
                      animation:
                        variant === "poster"
                          ? "rkd-progress-indeterminate 1.4s ease-in-out infinite, rkd-stripe-flow 0.65s linear infinite, rkd-poster-fire 1.2s ease-in-out infinite"
                          : "rkd-progress-indeterminate 1.4s ease-in-out infinite",
                    }
                  : {
                      width: `${percent}%`,
                      ...(variant === "poster"
                        ? {
                            animation:
                              "rkd-stripe-flow 0.65s linear infinite, rkd-poster-fire 1.2s ease-in-out infinite",
                          }
                        : {}),
                    }
              }
            />
          )}
        </div>
      </div>
    );
  }
);

ProgressBar.displayName = "ProgressBar";
