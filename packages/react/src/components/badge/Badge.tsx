import * as React from "react";
import { tv, type VariantProps } from "tailwind-variants";
import { cn } from "../../theme/utils";

export const badgeVariants = tv({
  base: "inline-flex shrink-0 items-center justify-center gap-1.5 font-mono font-semibold uppercase tracking-wider border transition-colors select-none",
  variants: {
    variant: {
      default:
        "bg-zinc-100 text-zinc-700 border-zinc-200 dark:bg-zinc-900 dark:text-zinc-300 dark:border-zinc-800",
      primary:
        "bg-violet-500/10 text-violet-600 border-violet-500/30 dark:bg-violet-500/15 dark:text-violet-300 dark:border-violet-500/30",
      success:
        "bg-emerald-500/10 text-emerald-600 border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-400 dark:border-emerald-500/30",
      danger:
        "bg-rose-500/10 text-rose-600 border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-400 dark:border-rose-500/30",
      warning:
        "bg-amber-500/10 text-amber-600 border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-400 dark:border-amber-500/30",
      outline:
        "bg-transparent text-zinc-600 border-zinc-300 dark:text-zinc-400 dark:border-zinc-700",
      live:
        "rounded-none bg-rose-600/12 text-rose-600 border-rose-600/40 dark:bg-rose-600/15 dark:text-rose-400 dark:border-rose-500/40 font-black tracking-[0.16em]",
      verified:
        "bg-violet-500/12 text-violet-700 border-violet-500/35 dark:bg-violet-500/15 dark:text-violet-300 dark:border-violet-500/40",
      resident:
        "bg-zinc-200/80 text-zinc-900 border-zinc-300 dark:bg-zinc-900 dark:text-zinc-100 dark:border-zinc-700",
      architect:
        "bg-amber-500/10 text-amber-700 border-amber-500/35 dark:bg-amber-500/12 dark:text-amber-300 dark:border-amber-500/35",
    },
    size: {
      sm: "h-5 px-2 text-[10px] rounded-md",
      default: "h-6 px-2.5 text-[11px] rounded-md",
      lg: "h-7 px-3 text-xs rounded-lg",
    },
    iconOnly: {
      true: "p-0 rounded-full",
      false: "",
    },
  },
  compoundVariants: [
    { iconOnly: true, size: "sm", class: "h-4 w-4 min-w-4" },
    { iconOnly: true, size: "default", class: "h-5 w-5 min-w-5" },
    { iconOnly: true, size: "lg", class: "h-6 w-6 min-w-6" },
  ],
  defaultVariants: {
    variant: "default",
    size: "default",
    iconOnly: false,
  },
});

export type BadgeRole = "verified" | "resident" | "architect";

const DEFAULT_ROLE_LABELS: Record<BadgeRole, string> = {
  verified: "Verified",
  resident: "Resident",
  architect: "Architect",
};

export const statusColorMap = {
  online: { dot: "bg-emerald-500", ring: "bg-emerald-500/40" },
  active: { dot: "bg-violet-500", ring: "bg-violet-500/40" },
  idle: { dot: "bg-amber-500", ring: "bg-amber-500/40" },
  busy: { dot: "bg-rose-500", ring: "bg-rose-500/40" },
  error: { dot: "bg-rose-500", ring: "bg-rose-500/40" },
  away: { dot: "bg-amber-500", ring: "bg-amber-500/40" },
  offline: { dot: "bg-zinc-400 dark:bg-zinc-600", ring: "bg-zinc-400/30" },
};

export type BadgeIndicator = keyof typeof statusColorMap;

function BadgeRoleIcon({ role, className }: { role: BadgeRole; className?: string }) {
  if (role === "verified") {
    return (
      <svg
        viewBox="0 0 16 16"
        fill="none"
        aria-hidden="true"
        className={cn("h-2.5 w-2.5 shrink-0", className)}
      >
        <path
          d="M8 1.5l1.65 1.15 2.02-.12.78 1.86 1.72 1.04-.4 1.98.4 1.98-1.72 1.04-.78 1.86-2.02-.12L8 14.5l-1.65-1.15-2.02.12-.78-1.86-1.72-1.04.4-1.98-.4-1.98 1.72-1.04.78-1.86 2.02.12L8 1.5z"
          fill="currentColor"
          fillOpacity="0.18"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeLinejoin="round"
        />
        <path
          d="M5.75 8.15L7.3 9.7l3.05-3.2"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (role === "resident") {
    return (
      <svg
        viewBox="0 0 16 16"
        fill="none"
        aria-hidden="true"
        className={cn("h-3 w-3 shrink-0", className)}
      >
        <circle cx="8" cy="8" r="5.75" stroke="currentColor" strokeWidth="1.3" />
        <circle cx="8" cy="8" r="2.2" fill="currentColor" />
        <path
          d="M8 2.25v1.6M8 12.15v1.6"
          stroke="currentColor"
          strokeWidth="1.15"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className={cn("h-3 w-3 shrink-0", className)}
    >
      <rect
        x="3"
        y="3"
        width="10"
        height="10"
        rx="2"
        stroke="currentColor"
        strokeWidth="1.2"
        fill="currentColor"
        fillOpacity="0.12"
      />
      <path
        d="M6 3v10M3 6h10M3 10h10"
        stroke="currentColor"
        strokeWidth="1"
        strokeOpacity="0.45"
      />
      <circle cx="10" cy="6" r="1.25" fill="currentColor" />
    </svg>
  );
}

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {
  /** Explicit role seal shortcut (`verified`, `resident`, `architect`). Sets variant and default icon. */
  role?: BadgeRole;
  /** Presence indicator dot (`online`, `active`, `idle`, `busy`, `error`, `away`, `offline`). */
  indicator?: BadgeIndicator;
  /** Alias for indicator. */
  status?: BadgeIndicator;
  /** Animates a radar pulse ring around the indicator dot (automatically true for `variant="live"`). */
  pulse?: boolean;
}

export const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  (
    {
      className,
      variant,
      size,
      iconOnly,
      role,
      indicator,
      status,
      pulse,
      children,
      ...props
    },
    ref
  ) => {
    const isLive = variant === "live";
    const resolvedVariant = (role ?? variant ?? "default") as NonNullable<VariantProps<typeof badgeVariants>["variant"]>;
    const resolvedRole = role ?? (["verified", "resident", "architect"].includes(resolvedVariant) ? (resolvedVariant as BadgeRole) : undefined);
    const resolvedIndicator = indicator ?? status ?? (isLive ? "busy" : undefined);
    const resolvedPulse = pulse ?? isLive;
    const indicatorCfg = resolvedIndicator ? statusColorMap[resolvedIndicator] : null;

    const isIconOnly = iconOnly ?? false;
    const hasChildren = React.Children.count(children) > 0;
    const content = isIconOnly ? null : hasChildren ? children : resolvedRole ? DEFAULT_ROLE_LABELS[resolvedRole] : null;

    return (
      <span
        ref={ref}
        className={cn(
          badgeVariants({
            variant: resolvedVariant,
            size,
            iconOnly: isIconOnly,
          }),
          className
        )}
        {...props}
      >
        {resolvedRole && <BadgeRoleIcon role={resolvedRole} />}
        {indicatorCfg && (
          <span className="relative flex h-1.5 w-1.5 shrink-0">
            {resolvedPulse && (
              <span
                className={cn(
                  "absolute inline-flex h-full w-full animate-ping rounded-full opacity-75",
                  indicatorCfg.ring
                )}
              />
            )}
            <span
              className={cn("relative inline-flex h-1.5 w-1.5 rounded-full", indicatorCfg.dot)}
            />
          </span>
        )}
        {content}
      </span>
    );
  }
);

Badge.displayName = "Badge";
