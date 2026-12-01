import * as React from "react";
import { cn } from "../../theme/utils";

export type ChannelAccent =
  | "emerald"
  | "violet"
  | "rose"
  | "amber"
  | "sky"
  | "zinc";

const ACCENT_BORDER: Record<ChannelAccent, string> = {
  emerald: "border-l-emerald-600/70 hover:border-l-emerald-400",
  violet: "border-l-violet-600/70 hover:border-l-violet-400",
  rose: "border-l-rose-600/70 hover:border-l-rose-400",
  amber: "border-l-amber-600/70 hover:border-l-amber-400",
  sky: "border-l-sky-600/70 hover:border-l-sky-400",
  zinc: "border-l-zinc-400 dark:border-l-zinc-700 hover:border-l-zinc-600 dark:hover:border-l-zinc-400",
};

const ACCENT_LABEL: Record<ChannelAccent, string> = {
  emerald: "text-emerald-600 dark:text-emerald-500",
  violet: "text-violet-600 dark:text-violet-400",
  rose: "text-rose-600 dark:text-rose-500",
  amber: "text-amber-600 dark:text-amber-500",
  sky: "text-sky-600 dark:text-sky-400",
  zinc: "text-zinc-500 dark:text-zinc-400",
};

export interface ChannelListProps extends React.HTMLAttributes<HTMLDivElement> {}

/** Hairline-divided vertical stack for ChannelRow items. */
export const ChannelList = React.forwardRef<HTMLDivElement, ChannelListProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "flex flex-col gap-px bg-zinc-200 dark:bg-zinc-900",
        className
      )}
      {...props}
    />
  )
);
ChannelList.displayName = "ChannelList";

export interface ChannelRowProps
  extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  /** Color-coded left accent spine and category label tone. */
  accent?: ChannelAccent;
  /** Small uppercase category label above the title (e.g. "Audio", "Social"). */
  category?: string;
  /** Primary channel or platform name. */
  title: string;
  /** Optional handle or secondary metadata line. */
  subtitle?: string;
  /** Leading icon rendered inside the sharp square frame. */
  icon?: React.ReactNode;
  /** Optional custom trailing element (defaults to an external arrow icon). */
  trailing?: React.ReactNode;
  /** Opens external URLs in a new tab with noopener/noreferrer. */
  external?: boolean;
}

export const ChannelRow = React.forwardRef<HTMLAnchorElement, ChannelRowProps>(
  (
    {
      className,
      accent = "zinc",
      category,
      title,
      subtitle,
      icon,
      trailing,
      external,
      href,
      target,
      rel,
      ...props
    },
    ref
  ) => {
    const isExternal =
      external ?? (typeof href === "string" && /^https?:\/\//.test(href));

    return (
      <a
        ref={ref}
        href={href}
        target={target ?? (isExternal ? "_blank" : undefined)}
        rel={rel ?? (isExternal ? "noopener noreferrer" : undefined)}
        className={cn(
          "group relative flex items-center justify-between gap-4 px-4 sm:px-5 py-3.5 bg-white dark:bg-zinc-950 border-l-2 transition-all duration-200 hover:bg-zinc-50 dark:hover:bg-zinc-900/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-violet-500",
          ACCENT_BORDER[accent],
          className
        )}
        {...props}
      >
        <div className="flex items-center gap-3.5 min-w-0">
          {icon && (
            <div
              className={cn(
                "flex h-10 w-10 shrink-0 items-center justify-center border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-black/60 group-hover:border-zinc-400 dark:group-hover:border-zinc-600 transition-colors",
                ACCENT_LABEL[accent]
              )}
            >
              {icon}
            </div>
          )}

          <div className="min-w-0 space-y-0.5">
            {category && (
              <div
                className={cn(
                  "text-[9px] font-black uppercase tracking-[0.22em] leading-none",
                  ACCENT_LABEL[accent]
                )}
              >
                {category}
              </div>
            )}
            <div className="truncate text-sm font-black uppercase tracking-wider text-zinc-900 dark:text-zinc-200 group-hover:text-zinc-950 dark:group-hover:text-white transition-colors">
              {title}
            </div>
            {subtitle && (
              <div className="truncate font-mono text-[11px] text-zinc-500 dark:text-zinc-500">
                {subtitle}
              </div>
            )}
          </div>
        </div>

        <span className="shrink-0 text-zinc-400 dark:text-zinc-700 group-hover:text-zinc-900 dark:group-hover:text-white transition-colors">
          {trailing ?? (
            <svg
              className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M7 7h10v10" />
              <path d="M7 17 17 7" />
            </svg>
          )}
        </span>
      </a>
    );
  }
);
ChannelRow.displayName = "ChannelRow";
