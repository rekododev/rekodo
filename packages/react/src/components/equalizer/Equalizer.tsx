import * as React from "react";
import { cn } from "../../theme/utils";

export interface EqualizerProps extends React.HTMLAttributes<HTMLDivElement> {
  isPlaying?: boolean;
  bars?: number;
  size?: "sm" | "default" | "lg";
  color?: "violet" | "emerald" | "rose" | "zinc";
  variant?: "bars" | "vu";
}

const sizeMap = {
  sm: { height: "h-3.5", barWidth: "w-[2px]", gap: "gap-[2px]" },
  default: { height: "h-5", barWidth: "w-[3px]", gap: "gap-[3px]" },
  lg: { height: "h-8", barWidth: "w-1", gap: "gap-1" },
};

const colorMap = {
  violet: "bg-violet-500 dark:bg-violet-400",
  emerald: "bg-emerald-500 dark:bg-emerald-400",
  rose: "bg-rose-500 dark:bg-rose-400",
  zinc: "bg-zinc-700 dark:bg-zinc-300",
};

const BAR_DURATIONS = [0.65, 0.48, 0.78, 0.54, 0.7, 0.44, 0.82, 0.6];
const BAR_DELAYS = [0, 0.14, 0.28, 0.08, 0.22, 0.34, 0.12, 0.26];
const IDLE_SCALES = [0.35, 0.6, 0.45, 0.75, 0.4, 0.55, 0.3, 0.5];

export function Equalizer({
  isPlaying = true,
  bars = 5,
  size = "default",
  color = "violet",
  variant = "bars",
  className,
  ...props
}: EqualizerProps) {
  const cfg = sizeMap[size];
  const barCount = Math.max(3, Math.min(16, bars));

  return (
    <div
      role="status"
      aria-label={isPlaying ? "Audio playing" : "Audio paused"}
      className={cn(
        "inline-flex items-end",
        cfg.height,
        cfg.gap,
        variant === "vu" &&
          "rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-100/80 dark:bg-zinc-950/80 px-2.5 py-1.5",
        className
      )}
      {...props}
    >
      {Array.from({ length: barCount }).map((_, idx) => {
        const duration = BAR_DURATIONS[idx % BAR_DURATIONS.length];
        const delay = BAR_DELAYS[idx % BAR_DELAYS.length];
        const idleScale = IDLE_SCALES[idx % IDLE_SCALES.length];
        const isPeak = variant === "vu" && idx >= barCount - 2;

        return (
          <span
            key={idx}
            className={cn(
              "h-full origin-bottom rounded-full transition-transform duration-300",
              cfg.barWidth,
              isPeak ? "bg-rose-500 dark:bg-rose-400" : colorMap[color]
            )}
            style={
              isPlaying
                ? {
                    animation: `rkd-eq-bar ${duration}s ease-in-out ${delay}s infinite`,
                  }
                : {
                    transform: `scaleY(${idleScale})`,
                    opacity: 0.45,
                  }
            }
          />
        );
      })}
    </div>
  );
}
