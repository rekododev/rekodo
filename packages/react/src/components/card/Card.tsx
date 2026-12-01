import * as React from "react";
import { cn } from "../../theme/utils";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  headerAction?: React.ReactNode;
  icon?: React.ReactNode;
  title?: string;
  variant?: "default" | "technical" | "poster";
  accent?: "violet" | "rose";
}

export function Card({
  children,
  className,
  title,
  icon,
  headerAction,
  variant = "default",
  accent = "violet",
  ...props
}: CardProps) {
  const isTechnical = variant === "technical";
  const isPoster = variant === "poster";
  const isRose = accent === "rose";

  return (
    <div
      className={cn(
        "group relative flex flex-col border transition-all duration-300",
        isPoster
          ? cn(
              "rounded-none border-zinc-200 dark:border-zinc-900 bg-white dark:bg-zinc-950 overflow-visible",
              isRose
                ? "hover:border-rose-600/50"
                : "hover:border-violet-600/50"
            )
          : cn(
              "rounded-xl border-zinc-200 dark:border-zinc-800/80 bg-white dark:bg-zinc-950 backdrop-blur-xl overflow-hidden",
              isRose
                ? "hover:border-rose-500/50"
                : "hover:border-violet-500/50"
            ),
        className
      )}
      {...props}
    >
      {isTechnical && (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-60 dark:opacity-35"
            style={{
              backgroundImage: isRose
                ? "linear-gradient(rgba(225, 29, 72, 0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(225, 29, 72, 0.06) 1px, transparent 1px)"
                : "linear-gradient(rgba(139, 92, 246, 0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(139, 92, 246, 0.06) 1px, transparent 1px)",
              backgroundSize: "20px 20px",
            }}
          />
          <span
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute top-0 left-0 h-2.5 w-2.5 border-t-2 border-l-2 border-zinc-300 dark:border-zinc-700 rounded-tl-xl transition-colors",
              isRose
                ? "group-hover:border-rose-500/70"
                : "group-hover:border-violet-500/70"
            )}
          />
          <span
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute bottom-0 right-0 h-2.5 w-2.5 border-b-2 border-r-2 border-zinc-300 dark:border-zinc-700 rounded-br-xl transition-colors",
              isRose
                ? "group-hover:border-rose-500/70"
                : "group-hover:border-violet-500/70"
            )}
          />
        </>
      )}

      {isPoster && (
        <>
          <span
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute -top-px -left-px h-8 w-8 border-t-2 border-l-2 transition-colors",
              isRose
                ? "border-rose-600/70 group-hover:border-rose-500"
                : "border-violet-600/70 group-hover:border-violet-500"
            )}
          />
          <span
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute -bottom-px -right-px h-8 w-8 border-b-2 border-r-2 transition-colors",
              isRose
                ? "border-rose-600/70 group-hover:border-rose-500"
                : "border-violet-600/70 group-hover:border-violet-500"
            )}
          />
        </>
      )}

      {(title || icon || headerAction) && (
        <div
          className={cn(
            "relative z-10 flex h-10 items-center justify-between border-b px-4",
            isPoster
              ? "border-zinc-200 dark:border-zinc-900 bg-zinc-50 dark:bg-black/60"
              : "border-zinc-200 dark:border-zinc-800/80 bg-zinc-100/80 dark:bg-zinc-900/80"
          )}
        >
          <div
            className={cn(
              "flex items-center gap-2 text-zinc-600 dark:text-zinc-400 transition-colors",
              isRose
                ? "group-hover:text-rose-600 dark:group-hover:text-rose-500"
                : "group-hover:text-violet-500 dark:group-hover:text-violet-400"
            )}
          >
            {icon}
            {title && (
              <span
                className={cn(
                  "text-xs uppercase",
                  isPoster
                    ? "font-black italic tracking-tight"
                    : "font-mono font-semibold tracking-wider"
                )}
              >
                {title}
              </span>
            )}
          </div>
          {headerAction && <div>{headerAction}</div>}
        </div>
      )}
      <div className="relative z-10 flex-1 p-5">{children}</div>
    </div>
  );
}
