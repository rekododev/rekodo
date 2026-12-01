import * as React from "react";
import { cn } from "../../theme/utils";

export interface DateRange {
  from?: Date;
  to?: Date;
}

export interface CalendarProps {
  mode?: "single" | "range";
  /** Controlled selected date (single mode) */
  value?: Date | null;
  /** Uncontrolled initial date (single mode) */
  defaultValue?: Date | null;
  /** Fires when selected date changes (single mode) */
  onValueChange?: (date: Date | null) => void;
  /** Controlled selected range (range mode) */
  range?: DateRange;
  /** Uncontrolled initial range (range mode) */
  defaultRange?: DateRange;
  /** Fires when selected range changes (range mode) */
  onRangeChange?: (range: DateRange) => void;
  /** Controlled visible month */
  month?: Date;
  /** Fires when visible month changes */
  onMonthChange?: (month: Date) => void;
  minDate?: Date;
  maxDate?: Date;
  /** Earliest selectable year in the scrollable year picker (default: 1900 or minDate year) */
  fromYear?: number;
  /** Latest selectable year in the scrollable year picker (default: 2100 or maxDate year) */
  toYear?: number;
  isDateDisabled?: (date: Date) => boolean;
  /** 0 = Sunday (default), 1 = Monday */
  weekStartsOn?: 0 | 1;
  locale?: string;
  accent?: "violet" | "rose";
  showTodayButton?: boolean;
  showClearButton?: boolean;
  className?: string;
}

export function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function isSameDay(a?: Date | null, b?: Date | null): boolean {
  if (!a || !b) return false;
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function isBeforeDay(a: Date, b: Date): boolean {
  return startOfDay(a).getTime() < startOfDay(b).getTime();
}

function isAfterDay(a: Date, b: Date): boolean {
  return startOfDay(a).getTime() > startOfDay(b).getTime();
}

function getMonthGrid(
  year: number,
  month: number,
  weekStartsOn: 0 | 1
): { date: Date; outside: boolean }[] {
  const firstOfMonth = new Date(year, month, 1);
  const firstWeekday = firstOfMonth.getDay();
  const leadingDays = (firstWeekday - weekStartsOn + 7) % 7;

  const days: { date: Date; outside: boolean }[] = [];
  for (let i = -leadingDays; i < 42 - leadingDays; i++) {
    const d = new Date(year, month, 1 + i);
    days.push({
      date: d,
      outside: d.getMonth() !== month,
    });
  }
  return days;
}

function getWeekdayLabels(locale: string, weekStartsOn: 0 | 1): string[] {
  const formatter = new Intl.DateTimeFormat(locale, { weekday: "short" });
  // 2024-01-07 is a Sunday
  const baseSunday = new Date(2024, 0, 7);
  const labels: string[] = [];
  for (let i = 0; i < 7; i++) {
    const dayIndex = (weekStartsOn + i) % 7;
    const d = new Date(baseSunday.getFullYear(), baseSunday.getMonth(), 7 + dayIndex);
    labels.push(formatter.format(d).slice(0, 2));
  }
  return labels;
}

const accentStyles = {
  violet: {
    selected: "bg-violet-600 text-white hover:bg-violet-500 font-semibold shadow-sm shadow-violet-500/25",
    rangeMid: "bg-violet-500/15 text-violet-700 dark:text-violet-200 rounded-none",
    rangeStart: "bg-violet-600 text-white rounded-r-none font-semibold",
    rangeEnd: "bg-violet-600 text-white rounded-l-none font-semibold",
    todayDot: "bg-violet-500",
    todayRing: "ring-1 ring-inset ring-violet-500/50",
    monthActive: "bg-violet-600 text-white",
    footerAccent: "text-violet-600 dark:text-violet-400 hover:bg-violet-500/10",
  },
  rose: {
    selected: "bg-rose-600 text-white hover:bg-rose-500 font-semibold shadow-sm shadow-rose-500/25",
    rangeMid: "bg-rose-500/15 text-rose-700 dark:text-rose-200 rounded-none",
    rangeStart: "bg-rose-600 text-white rounded-r-none font-semibold",
    rangeEnd: "bg-rose-600 text-white rounded-l-none font-semibold",
    todayDot: "bg-rose-500",
    todayRing: "ring-1 ring-inset ring-rose-500/50",
    monthActive: "bg-rose-600 text-white",
    footerAccent: "text-rose-600 dark:text-rose-400 hover:bg-rose-500/10",
  },
};

export function Calendar({
  mode = "single",
  value: controlledValue,
  defaultValue = null,
  onValueChange,
  range: controlledRange,
  defaultRange = {},
  onRangeChange,
  month: controlledMonth,
  onMonthChange,
  minDate,
  maxDate,
  fromYear,
  toYear,
  isDateDisabled,
  weekStartsOn = 0,
  locale = "en-US",
  accent = "violet",
  showTodayButton = true,
  showClearButton = true,
  className,
}: CalendarProps) {
  const today = React.useMemo(() => startOfDay(new Date()), []);

  const [uncontrolledValue, setUncontrolledValue] = React.useState<Date | null>(
    defaultValue
  );
  const [uncontrolledRange, setUncontrolledRange] =
    React.useState<DateRange>(defaultRange);

  const isSingleControlled = controlledValue !== undefined;
  const isRangeControlled = controlledRange !== undefined;

  const currentValue = isSingleControlled ? controlledValue : uncontrolledValue;
  const currentRange = isRangeControlled ? controlledRange : uncontrolledRange;

  const initialAnchor =
    controlledMonth ??
    (mode === "single" ? currentValue : currentRange.from) ??
    today;

  const [uncontrolledMonth, setUncontrolledMonth] = React.useState<Date>(
    () => new Date(initialAnchor.getFullYear(), initialAnchor.getMonth(), 1)
  );
  const [viewMode, setViewMode] = React.useState<"days" | "months" | "years">("days");
  const [hoveredDate, setHoveredDate] = React.useState<Date | null>(null);
  const activeYearRef = React.useRef<HTMLButtonElement | null>(null);

  const isMonthControlled = controlledMonth !== undefined;
  const viewMonth = isMonthControlled ? controlledMonth : uncontrolledMonth;
  const viewYear = viewMonth.getFullYear();
  const viewMonthIndex = viewMonth.getMonth();

  const setViewMonth = React.useCallback(
    (next: Date) => {
      const normalized = new Date(next.getFullYear(), next.getMonth(), 1);
      if (!isMonthControlled) setUncontrolledMonth(normalized);
      onMonthChange?.(normalized);
    },
    [isMonthControlled, onMonthChange]
  );

  const checkDisabled = React.useCallback(
    (d: Date) => {
      if (minDate && isBeforeDay(d, minDate)) return true;
      if (maxDate && isAfterDay(d, maxDate)) return true;
      if (isDateDisabled?.(d)) return true;
      return false;
    },
    [minDate, maxDate, isDateDisabled]
  );

  const handleSelectDay = (date: Date) => {
    if (checkDisabled(date)) return;
    const clean = startOfDay(date);

    if (mode === "single") {
      if (!isSingleControlled) setUncontrolledValue(clean);
      onValueChange?.(clean);
      if (clean.getMonth() !== viewMonthIndex || clean.getFullYear() !== viewYear) {
        setViewMonth(clean);
      }
      return;
    }

    // Range mode
    const { from, to } = currentRange;
    let nextRange: DateRange;
    if (!from || (from && to)) {
      nextRange = { from: clean, to: undefined };
    } else if (isBeforeDay(clean, from)) {
      nextRange = { from: clean, to: from };
    } else {
      nextRange = { from, to: clean };
    }

    if (!isRangeControlled) setUncontrolledRange(nextRange);
    onRangeChange?.(nextRange);
  };

  const handleToday = () => {
    setViewMonth(today);
    setViewMode("days");
    if (!checkDisabled(today) && mode === "single") {
      if (!isSingleControlled) setUncontrolledValue(today);
      onValueChange?.(today);
    }
  };

  const handleClear = () => {
    if (mode === "single") {
      if (!isSingleControlled) setUncontrolledValue(null);
      onValueChange?.(null);
    } else {
      const empty: DateRange = {};
      if (!isRangeControlled) setUncontrolledRange(empty);
      onRangeChange?.(empty);
    }
  };

  const weekdayLabels = React.useMemo(
    () => getWeekdayLabels(locale, weekStartsOn),
    [locale, weekStartsOn]
  );

  const monthNames = React.useMemo(() => {
    const fmt = new Intl.DateTimeFormat(locale, { month: "short" });
    return Array.from({ length: 12 }, (_, m) => fmt.format(new Date(2024, m, 1)));
  }, [locale]);

  const monthLabel = React.useMemo(() => {
    return new Intl.DateTimeFormat(locale, { month: "long" }).format(
      new Date(viewYear, viewMonthIndex, 1)
    );
  }, [locale, viewYear, viewMonthIndex]);

  const years = React.useMemo(() => {
    const start = Math.min(
      fromYear ?? minDate?.getFullYear() ?? 1900,
      viewYear
    );
    const end = Math.max(
      toYear ?? maxDate?.getFullYear() ?? 2100,
      viewYear
    );
    const list: number[] = [];
    for (let y = start; y <= end; y++) {
      list.push(y);
    }
    return list;
  }, [fromYear, toYear, minDate, maxDate, viewYear]);

  React.useEffect(() => {
    if (viewMode === "years") {
      activeYearRef.current?.scrollIntoView({ block: "center" });
    }
  }, [viewMode, viewYear]);

  const days = React.useMemo(
    () => getMonthGrid(viewYear, viewMonthIndex, weekStartsOn),
    [viewYear, viewMonthIndex, weekStartsOn]
  );

  const theme = accentStyles[accent];

  // Effective range for highlighting (supports hover preview when only `from` is selected)
  const previewRange = React.useMemo((): { start?: Date; end?: Date } => {
    if (mode !== "range" || !currentRange.from) return {};
    if (currentRange.to) {
      return { start: currentRange.from, end: currentRange.to };
    }
    if (hoveredDate && !checkDisabled(hoveredDate)) {
      return isBeforeDay(hoveredDate, currentRange.from)
        ? { start: hoveredDate, end: currentRange.from }
        : { start: currentRange.from, end: hoveredDate };
    }
    return { start: currentRange.from, end: undefined };
  }, [mode, currentRange, hoveredDate, checkDisabled]);

  const hasSelection =
    mode === "single"
      ? Boolean(currentValue)
      : Boolean(currentRange.from || currentRange.to);

  return (
    <div
      className={cn(
        "w-[280px] select-none rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-3 text-zinc-950 dark:text-zinc-50",
        className
      )}
    >
      {/* Navigation Header */}
      <div className="mb-3 flex items-center justify-between gap-1">
        <button
          type="button"
          onClick={() => {
            if (viewMode === "days") {
              setViewMonth(new Date(viewYear, viewMonthIndex - 1, 1));
            } else if (viewMode === "months") {
              setViewMonth(new Date(viewYear - 1, viewMonthIndex, 1));
            } else {
              setViewMonth(new Date(viewYear - 12, viewMonthIndex, 1));
            }
          }}
          aria-label={
            viewMode === "days"
              ? "Previous month"
              : viewMode === "months"
              ? "Previous year"
              : "Previous 12 years"
          }
          className="flex h-7 w-7 items-center justify-center rounded-lg border border-transparent text-zinc-500 hover:border-zinc-200 dark:hover:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-900 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors cursor-pointer"
        >
          <svg
            className="h-4 w-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m15 18-6-6 6-6" />
          </svg>
        </button>

        <div className="flex items-center gap-0.5">
          <button
            type="button"
            onClick={() =>
              setViewMode((v) => (v === "months" ? "days" : "months"))
            }
            aria-label="Choose month"
            className={cn(
              "inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold tracking-tight transition-colors cursor-pointer",
              viewMode === "months"
                ? "bg-zinc-100 dark:bg-zinc-900 text-zinc-950 dark:text-white"
                : "text-zinc-900 dark:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900"
            )}
          >
            <span>{monthLabel}</span>
            <svg
              className={cn(
                "h-3 w-3 text-zinc-400 transition-transform duration-150",
                viewMode === "months" && "rotate-180"
              )}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>

          <button
            type="button"
            onClick={() =>
              setViewMode((v) => (v === "years" ? "days" : "years"))
            }
            aria-label="Choose year"
            className={cn(
              "inline-flex items-center gap-1 rounded-lg px-2 py-1 font-mono text-xs font-semibold tabular-nums transition-colors cursor-pointer",
              viewMode === "years"
                ? "bg-zinc-100 dark:bg-zinc-900 text-zinc-950 dark:text-white"
                : "text-zinc-900 dark:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900"
            )}
          >
            <span>{viewYear}</span>
            <svg
              className={cn(
                "h-3 w-3 text-zinc-400 transition-transform duration-150",
                viewMode === "years" && "rotate-180"
              )}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            if (viewMode === "days") {
              setViewMonth(new Date(viewYear, viewMonthIndex + 1, 1));
            } else if (viewMode === "months") {
              setViewMonth(new Date(viewYear + 1, viewMonthIndex, 1));
            } else {
              setViewMonth(new Date(viewYear + 12, viewMonthIndex, 1));
            }
          }}
          aria-label={
            viewMode === "days"
              ? "Next month"
              : viewMode === "months"
              ? "Next year"
              : "Next 12 years"
          }
          className="flex h-7 w-7 items-center justify-center rounded-lg border border-transparent text-zinc-500 hover:border-zinc-200 dark:hover:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-900 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors cursor-pointer"
        >
          <svg
            className="h-4 w-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m9 18 6-6-6-6" />
          </svg>
        </button>
      </div>

      {viewMode === "years" ? (
        <div className="max-h-[212px] overflow-y-auto rkd-scrollbar pr-1">
          <div className="grid grid-cols-3 gap-1.5 py-1">
            {years.map((year) => {
              const isCurrent = year === viewYear;
              const isYearDisabled =
                (minDate && year < minDate.getFullYear()) ||
                (maxDate && year > maxDate.getFullYear());
              return (
                <button
                  key={year}
                  ref={isCurrent ? activeYearRef : undefined}
                  type="button"
                  disabled={Boolean(isYearDisabled)}
                  onClick={() => {
                    setViewMonth(new Date(year, viewMonthIndex, 1));
                    setViewMode("days");
                  }}
                  className={cn(
                    "h-9 rounded-lg font-mono text-xs tabular-nums transition-colors cursor-pointer",
                    isCurrent
                      ? theme.monthActive
                      : "text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-900 hover:text-zinc-950 dark:hover:text-white",
                    isYearDisabled && "opacity-30 pointer-events-none"
                  )}
                >
                  {year}
                </button>
              );
            })}
          </div>
        </div>
      ) : viewMode === "months" ? (
        <div className="grid grid-cols-3 gap-1.5 py-1">
          {monthNames.map((name, idx) => {
            const isCurrent = idx === viewMonthIndex;
            return (
              <button
                key={name}
                type="button"
                onClick={() => {
                  setViewMonth(new Date(viewYear, idx, 1));
                  setViewMode("days");
                }}
                className={cn(
                  "h-9 rounded-lg font-mono text-xs transition-colors cursor-pointer",
                  isCurrent
                    ? theme.monthActive
                    : "text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-900 hover:text-zinc-950 dark:hover:text-white"
                )}
              >
                {name}
              </button>
            );
          })}
        </div>
      ) : (
        <>
          {/* Weekday Headers */}
          <div className="mb-1 grid grid-cols-7 text-center">
            {weekdayLabels.map((day) => (
              <div
                key={day}
                className="py-1 font-mono text-[10px] font-medium uppercase tracking-wider text-zinc-400 dark:text-zinc-500"
              >
                {day}
              </div>
            ))}
          </div>

          {/* 6x7 Day Grid */}
          <div
            role="grid"
            className="grid grid-cols-7 gap-y-0.5"
            onMouseLeave={() => setHoveredDate(null)}
          >
            {days.map(({ date, outside }) => {
              const disabled = checkDisabled(date);
              const isToday = isSameDay(date, today);

              const isSingleSelected =
                mode === "single" && isSameDay(date, currentValue);

              const isRangeStart =
                mode === "range" && isSameDay(date, previewRange.start);
              const isRangeEnd =
                mode === "range" && isSameDay(date, previewRange.end);
              const isInRange =
                mode === "range" &&
                previewRange.start &&
                previewRange.end &&
                isAfterDay(date, previewRange.start) &&
                isBeforeDay(date, previewRange.end);
              const isSameRangeDay = isRangeStart && isRangeEnd;

              return (
                <button
                  key={date.toISOString()}
                  type="button"
                  disabled={disabled}
                  aria-pressed={isSingleSelected || isRangeStart || isRangeEnd}
                  aria-label={date.toDateString()}
                  onMouseEnter={() => {
                    if (mode === "range" && currentRange.from && !currentRange.to) {
                      setHoveredDate(date);
                    }
                  }}
                  onClick={() => handleSelectDay(date)}
                  className={cn(
                    "relative flex h-8 w-full items-center justify-center rounded-lg font-mono text-xs tabular-nums transition-colors cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-violet-500/40",
                    outside && "text-zinc-300 dark:text-zinc-700",
                    !outside &&
                      !isSingleSelected &&
                      !isRangeStart &&
                      !isRangeEnd &&
                      !isInRange &&
                      "text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-900",
                    isToday &&
                      !isSingleSelected &&
                      !isRangeStart &&
                      !isRangeEnd &&
                      theme.todayRing,
                    isSingleSelected && theme.selected,
                    isSameRangeDay && theme.selected,
                    !isSameRangeDay && isRangeStart && (previewRange.end ? theme.rangeStart : theme.selected),
                    !isSameRangeDay && isRangeEnd && theme.rangeEnd,
                    isInRange && theme.rangeMid,
                    disabled && "opacity-30 pointer-events-none cursor-not-allowed line-through"
                  )}
                >
                  <span>{date.getDate()}</span>
                  {isToday && !isSingleSelected && !isRangeStart && !isRangeEnd && (
                    <span
                      className={cn(
                        "absolute bottom-1 h-1 w-1 rounded-full",
                        theme.todayDot
                      )}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </>
      )}

      {/* Footer Actions */}
      {(showTodayButton || showClearButton) && (
        <div className="mt-3 flex items-center justify-between border-t border-zinc-200/80 dark:border-zinc-800/80 pt-2.5">
          {showTodayButton ? (
            <button
              type="button"
              onClick={handleToday}
              className={cn(
                "rounded-md px-2 py-1 font-mono text-[11px] font-medium transition-colors cursor-pointer",
                theme.footerAccent
              )}
            >
              Today
            </button>
          ) : (
            <span />
          )}
          {showClearButton && hasSelection && (
            <button
              type="button"
              onClick={handleClear}
              className="rounded-md px-2 py-1 font-mono text-[11px] text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-900 hover:text-zinc-900 dark:hover:text-zinc-200 transition-colors cursor-pointer"
            >
              Clear
            </button>
          )}
        </div>
      )}
    </div>
  );
}
