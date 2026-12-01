import * as React from "react";
import { cn } from "../../theme/utils";

export type ReactionTone = "rose" | "violet" | "emerald" | "amber" | "sky";

export interface ReactionItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  count?: number;
  tone?: ReactionTone;
}

const TONE_TEXT: Record<ReactionTone, string> = {
  rose: "text-rose-500",
  violet: "text-violet-500",
  emerald: "text-emerald-500",
  amber: "text-amber-500",
  sky: "text-sky-500",
};

const TONE_BG: Record<ReactionTone, string> = {
  rose: "bg-rose-500/15 text-rose-500 border-rose-500/30",
  violet: "bg-violet-500/15 text-violet-500 border-violet-500/30",
  emerald: "bg-emerald-500/15 text-emerald-500 border-emerald-500/30",
  amber: "bg-amber-500/15 text-amber-500 border-amber-500/30",
  sky: "bg-sky-500/15 text-sky-500 border-sky-500/30",
};

export interface ReactionBarProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "onToggle"> {
  reactions: ReactionItem[];
  activeIds?: string[];
  onToggle?: (reactionId: string) => void;
  size?: "sm" | "default";
  /** Optional animated breathing pulse on active reactions (defaults to false to prevent visual fatigue). */
  pulse?: boolean;
}

/**
 * Audio reaction shard bar for albums, tracks, and live-streams.
 * Active reactions are clean and solid by default, with optional pulse.
 */
export const ReactionBar = React.forwardRef<HTMLDivElement, ReactionBarProps>(
  (
    {
      className,
      reactions,
      activeIds = [],
      onToggle,
      size = "default",
      pulse = false,
      ...props
    },
    ref
  ) => {
    const isSm = size === "sm";

    return (
      <div
        ref={ref}
        className={cn(
          "inline-flex items-center gap-1.5 p-1 bg-zinc-100 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800/80 rounded-lg",
          className
        )}
        {...props}
      >
        {reactions.map((item) => {
          const isActive = activeIds.includes(item.id);
          const tone = item.tone ?? "rose";

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onToggle?.(item.id)}
              aria-pressed={isActive}
              className={cn(
                "relative group flex items-center gap-2 rounded-md transition-all select-none cursor-pointer overflow-hidden border",
                isSm ? "px-2 py-1 text-xs" : "px-2.5 py-1.5 text-xs font-semibold",
                isActive
                  ? cn(
                      TONON_BG_ACTIVE(tone),
                      "shadow-xs"
                    )
                  : "bg-transparent border-transparent text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200/60 dark:hover:bg-zinc-800/60 hover:text-zinc-950 dark:hover:text-zinc-200"
              )}
            >
              {/* Optional internal pulse glow overlay */}
              {isActive && pulse && (
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute inset-0 opacity-20 animate-pulse pointer-events-none",
                    PULSE_BG(tone)
                  )}
                />
              )}

              {item.icon && (
                <span
                  className={cn(
                    "relative z-10 shrink-0 transition-transform group-hover:scale-110",
                    isActive ? TONE_TEXT[tone] : "text-zinc-400 dark:text-zinc-500"
                  )}
                >
                  {item.icon}
                </span>
              )}

              <span className="relative z-10 font-mono text-[10px] font-black uppercase tracking-wider">
                {item.label}
              </span>

              {item.count !== undefined && (
                <span
                  className={cn(
                    "relative z-10 font-mono text-[10px]",
                    isActive
                      ? TONE_TEXT[tone]
                      : "text-zinc-400 dark:text-zinc-500"
                  )}
                >
                  {item.count}
                </span>
              )}
            </button>
          );
        })}
      </div>
    );
  }
);

ReactionBar.displayName = "ReactionBar";

function TONON_BG_ACTIVE(tone: ReactionTone): string {
  return TONE_BG[tone];
}

function PULSE_BG(tone: ReactionTone): string {
  switch (tone) {
    case "rose":
      return "bg-rose-500";
    case "violet":
      return "bg-violet-500";
    case "emerald":
      return "bg-emerald-500";
    case "amber":
      return "bg-amber-500";
    case "sky":
      return "bg-sky-500";
  }
}
