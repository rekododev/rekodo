import * as React from "react";
import { cn } from "../../theme/utils";

export interface NavRibbonItem {
  /** Unique identifier for controlled/uncontrolled selection. */
  value: string;
  /** Visible label text. */
  label: string;
  /** Optional navigation URL (renders an anchor instead of a button). */
  href?: string;
  /** Optional leading icon. */
  icon?: React.ReactNode;
  /** Optional compact count or tag displayed beside the label. */
  count?: number | string;
  /** Disables interaction on this item. */
  disabled?: boolean;
}

export interface NavRibbonProps
  extends Omit<React.HTMLAttributes<HTMLElement>, "onChange"> {
  items: NavRibbonItem[];
  /** Controlled active item value. */
  value?: string;
  /** Initial active item value when uncontrolled. */
  defaultValue?: string;
  /** Callback fired when an item is selected. */
  onValueChange?: (value: string) => void;
  /** Pill = kinetic rounded filter strip; sharp = 90-degree live-house tag strip. */
  variant?: "pill" | "sharp";
  /** Accent color for the active state. */
  accent?: "violet" | "rose";
  /** Renders a subtle bottom hairline border. */
  bordered?: boolean;
}

export const NavRibbon = React.forwardRef<HTMLElement, NavRibbonProps>(
  (
    {
      className,
      items,
      value: controlledValue,
      defaultValue,
      onValueChange,
      variant = "pill",
      accent = "violet",
      bordered = true,
      "aria-label": ariaLabel = "Filter navigation",
      ...props
    },
    ref
  ) => {
    const [uncontrolledValue, setUncontrolledValue] = React.useState<string>(
      defaultValue ?? items[0]?.value ?? ""
    );

    const isControlled = controlledValue !== undefined;
    const activeValue = isControlled ? controlledValue : uncontrolledValue;

    const handleSelect = (itemValue: string) => {
      if (!isControlled) setUncontrolledValue(itemValue);
      onValueChange?.(itemValue);
    };

    const isRose = accent === "rose";
    const isSharp = variant === "sharp";

    return (
      <nav
        ref={ref}
        aria-label={ariaLabel}
        className={cn(
          "flex w-full items-center gap-2 overflow-x-auto rkd-hide-scrollbar py-1",
          bordered && "pb-3 border-b border-zinc-200 dark:border-zinc-900",
          className
        )}
        {...props}
      >
        {items.map((item) => {
          const isActive = activeValue === item.value;

          const itemClassName = cn(
            "inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap font-black uppercase tracking-widest transition-all select-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500",
            isSharp
              ? "rounded-none px-3.5 py-2 text-[11px]"
              : "rounded-full px-4 py-2 text-[11px]",
            item.disabled && "opacity-40 pointer-events-none",
            isActive
              ? isRose
                ? "bg-rose-600 text-white border border-rose-600 shadow-[0_0_16px_rgba(225,29,72,0.35)]"
                : "bg-violet-600 text-white border border-violet-600 shadow-[0_0_16px_rgba(139,92,246,0.35)]"
              : "bg-zinc-100 text-zinc-600 border border-zinc-200 hover:border-zinc-300 hover:text-zinc-950 dark:bg-zinc-900 dark:text-zinc-400 dark:border-zinc-800 dark:hover:border-zinc-700 dark:hover:text-zinc-200"
          );

          const content = (
            <>
              {item.icon && <span className="shrink-0">{item.icon}</span>}
              <span>{item.label}</span>
              {item.count !== undefined && (
                <span
                  className={cn(
                    "font-mono text-[10px] font-semibold",
                    isActive
                      ? "text-white/80"
                      : "text-zinc-400 dark:text-zinc-600"
                  )}
                >
                  {item.count}
                </span>
              )}
            </>
          );

          if (item.href) {
            return (
              <a
                key={item.value}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                onClick={() => handleSelect(item.value)}
                className={itemClassName}
              >
                {content}
              </a>
            );
          }

          return (
            <button
              key={item.value}
              type="button"
              disabled={item.disabled}
              aria-pressed={isActive}
              onClick={() => handleSelect(item.value)}
              className={itemClassName}
            >
              {content}
            </button>
          );
        })}
      </nav>
    );
  }
);

NavRibbon.displayName = "NavRibbon";
