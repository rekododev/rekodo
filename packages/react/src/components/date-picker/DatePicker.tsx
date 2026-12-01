import * as React from "react";
import { createPortal } from "react-dom";
import { cn } from "../../theme/utils";
import { Calendar, type DateRange } from "./Calendar";

export interface DatePickerProps {
  mode?: "single" | "range";
  /** Controlled selected date (single mode) */
  value?: Date | null;
  /** Uncontrolled initial date (single mode) */
  defaultValue?: Date | null;
  /** Fires when date changes (single mode) */
  onValueChange?: (date: Date | null) => void;
  /** Controlled date range (range mode) */
  range?: DateRange;
  /** Uncontrolled initial range (range mode) */
  defaultRange?: DateRange;
  /** Fires when range changes (range mode) */
  onRangeChange?: (range: DateRange) => void;
  placeholder?: string;
  /** Custom formatter for displaying the selected date(s) */
  formatDate?: (date: Date) => string;
  locale?: string;
  minDate?: Date;
  maxDate?: Date;
  /** Earliest selectable year in the scrollable year picker (default: 1900 or minDate year) */
  fromYear?: number;
  /** Latest selectable year in the scrollable year picker (default: 2100 or maxDate year) */
  toYear?: number;
  isDateDisabled?: (date: Date) => boolean;
  weekStartsOn?: 0 | 1;
  closeOnSelect?: boolean;
  clearable?: boolean;
  size?: "sm" | "default" | "lg";
  accent?: "violet" | "rose";
  disabled?: boolean;
  invalid?: boolean;
  className?: string;
  "aria-label"?: string;
}

const triggerSizeMap = {
  sm: "h-8 px-2.5 text-xs rounded-md",
  default: "h-9 px-3 text-sm rounded-lg",
  lg: "h-11 px-4 text-base rounded-xl",
};

const accentStyles = {
  violet: {
    triggerFocus: "focus-visible:ring-violet-500/30 focus-visible:border-violet-500",
    triggerOpen: "border-violet-500 ring-2 ring-violet-500/25",
    iconOpen: "text-violet-500",
  },
  rose: {
    triggerFocus: "focus-visible:ring-rose-500/25 focus-visible:border-rose-600",
    triggerOpen: "border-rose-600 ring-2 ring-rose-600/25",
    iconOpen: "text-rose-500",
  },
};

export function DatePicker({
  mode = "single",
  value: controlledValue,
  defaultValue = null,
  onValueChange,
  range: controlledRange,
  defaultRange = {},
  onRangeChange,
  placeholder,
  formatDate,
  locale = "en-US",
  minDate,
  maxDate,
  fromYear,
  toYear,
  isDateDisabled,
  weekStartsOn = 0,
  closeOnSelect = true,
  clearable = true,
  size = "default",
  accent = "violet",
  disabled = false,
  invalid = false,
  className,
  "aria-label": ariaLabel,
}: DatePickerProps) {
  const [uncontrolledValue, setUncontrolledValue] = React.useState<Date | null>(
    defaultValue
  );
  const [uncontrolledRange, setUncontrolledRange] =
    React.useState<DateRange>(defaultRange);
  const [open, setOpen] = React.useState(false);
  const [coords, setCoords] = React.useState<{
    top: number;
    left: number;
    placement: "bottom" | "top";
  } | null>(null);

  const triggerRef = React.useRef<HTMLButtonElement | null>(null);
  const popoverRef = React.useRef<HTMLDivElement | null>(null);
  const dialogId = React.useId();

  const isSingleControlled = controlledValue !== undefined;
  const isRangeControlled = controlledRange !== undefined;

  const currentValue = isSingleControlled ? controlledValue : uncontrolledValue;
  const currentRange = isRangeControlled ? controlledRange : uncontrolledRange;

  const defaultFormatter = React.useCallback(
    (d: Date) =>
      new Intl.DateTimeFormat(locale, {
        year: "numeric",
        month: "short",
        day: "numeric",
      }).format(d),
    [locale]
  );

  const fmt = formatDate ?? defaultFormatter;

  const displayText = React.useMemo(() => {
    if (mode === "single") {
      return currentValue ? fmt(currentValue) : "";
    }
    if (currentRange.from && currentRange.to) {
      return `${fmt(currentRange.from)} — ${fmt(currentRange.to)}`;
    }
    if (currentRange.from) {
      return `${fmt(currentRange.from)} — ...`;
    }
    return "";
  }, [mode, currentValue, currentRange, fmt]);

  const resolvedPlaceholder =
    placeholder ?? (mode === "range" ? "Select date range..." : "Select date...");

  const hasSelection =
    mode === "single"
      ? Boolean(currentValue)
      : Boolean(currentRange.from || currentRange.to);

  const handleSingleChange = (next: Date | null) => {
    if (!isSingleControlled) setUncontrolledValue(next);
    onValueChange?.(next);
    if (closeOnSelect && next) {
      setOpen(false);
      triggerRef.current?.focus({ preventScroll: true });
    }
  };

  const handleRangeChange = (next: DateRange) => {
    if (!isRangeControlled) setUncontrolledRange(next);
    onRangeChange?.(next);
    if (closeOnSelect && next.from && next.to) {
      setOpen(false);
      triggerRef.current?.focus({ preventScroll: true });
    }
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (mode === "single") {
      if (!isSingleControlled) setUncontrolledValue(null);
      onValueChange?.(null);
    } else {
      if (!isRangeControlled) setUncontrolledRange({});
      onRangeChange?.({});
    }
  };

  const updatePosition = React.useCallback(() => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const popoverW = 280;
    const popoverH = 340;
    const spaceBelow = window.innerHeight - rect.bottom;
    const shouldFlip = spaceBelow < popoverH && rect.top > popoverH;

    const rawLeft = rect.left + window.scrollX;
    const maxLeft = window.scrollX + window.innerWidth - popoverW - 12;
    const clampedLeft = Math.max(12, Math.min(rawLeft, maxLeft));

    setCoords({
      top: shouldFlip
        ? rect.top + window.scrollY - 6
        : rect.bottom + window.scrollY + 6,
      left: clampedLeft,
      placement: shouldFlip ? "top" : "bottom",
    });
  }, []);

  React.useLayoutEffect(() => {
    if (!open) {
      setCoords(null);
      return;
    }
    updatePosition();
  }, [open, updatePosition]);

  React.useEffect(() => {
    if (!open) return;

    const onPointerDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        !triggerRef.current?.contains(target) &&
        !popoverRef.current?.contains(target)
      ) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus({ preventScroll: true });
      }
    };

    window.addEventListener("scroll", updatePosition, true);
    window.addEventListener("resize", updatePosition);
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("scroll", updatePosition, true);
      window.removeEventListener("resize", updatePosition);
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, updatePosition]);

  const theme = accentStyles[accent];

  return (
    <div className={cn("relative w-full", className)}>
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-controls={dialogId}
        aria-haspopup="dialog"
        aria-label={ariaLabel}
        aria-invalid={invalid || undefined}
        disabled={disabled}
        onClick={() => setOpen((prev) => !prev)}
        className={cn(
          "flex w-full items-center justify-between gap-2 border bg-white text-zinc-950 transition-all duration-200 outline-none cursor-pointer",
          "dark:bg-zinc-900/70 dark:text-zinc-50",
          "border-zinc-200 hover:border-zinc-300 dark:border-zinc-800 dark:hover:border-zinc-700",
          "focus-visible:ring-2",
          theme.triggerFocus,
          open && theme.triggerOpen,
          invalid &&
            "border-rose-500/70 focus-visible:border-rose-500 focus-visible:ring-rose-500/25",
          disabled && "opacity-50 pointer-events-none cursor-not-allowed",
          triggerSizeMap[size]
        )}
      >
        <span className="flex items-center gap-2 min-w-0">
          <svg
            className={cn(
              "h-4 w-4 shrink-0 text-zinc-400 transition-colors",
              open && theme.iconOpen
            )}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect width="18" height="18" x="3" y="4" rx="2" />
            <line x1="16" x2="16" y1="2" y2="6" />
            <line x1="8" x2="8" y1="2" y2="6" />
            <line x1="3" x2="21" y1="10" y2="10" />
          </svg>
          <span
            className={cn(
              "truncate",
              displayText
                ? "font-mono tabular-nums text-[0.92em]"
                : "text-zinc-400 dark:text-zinc-500"
            )}
          >
            {displayText || resolvedPlaceholder}
          </span>
        </span>

        {clearable && hasSelection && !disabled && (
          <span
            role="button"
            tabIndex={-1}
            aria-label="Clear date"
            onClick={handleClear}
            className="flex h-5 w-5 shrink-0 items-center justify-center rounded text-zinc-400 hover:bg-zinc-200/70 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200 transition-colors"
          >
            <svg
              className="h-3.5 w-3.5"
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
          </span>
        )}
      </button>

      {open &&
        coords !== null &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={popoverRef}
            id={dialogId}
            role="dialog"
            aria-label="Choose date"
            style={{
              position: "absolute",
              top: coords.top,
              left: coords.left,
              transform: coords.placement === "top" ? "translateY(-100%)" : undefined,
            }}
            className="z-[9999] shadow-2xl shadow-black/20 dark:shadow-black/75 rounded-xl animate-in fade-in-50 zoom-in-95 duration-100"
          >
            <Calendar
              mode={mode}
              value={currentValue}
              onValueChange={handleSingleChange}
              range={currentRange}
              onRangeChange={handleRangeChange}
              minDate={minDate}
              maxDate={maxDate}
              fromYear={fromYear}
              toYear={toYear}
              isDateDisabled={isDateDisabled}
              weekStartsOn={weekStartsOn}
              locale={locale}
              accent={accent}
            />
          </div>,
          document.body
        )}
    </div>
  );
}
