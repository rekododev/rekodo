import * as React from "react";
import { tv, type VariantProps } from "tailwind-variants";
import { cn } from "../../theme/utils";

export const sliderVariants = tv({
  slots: {
    root: "relative flex w-full touch-none select-none items-center group",
    track:
      "relative w-full grow overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800 cursor-pointer",
    range: "absolute h-full rounded-full transition-[width] duration-75",
    thumb:
      "absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 bg-white dark:bg-zinc-950 shadow-sm transition-transform duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-zinc-950 cursor-grab active:cursor-grabbing active:scale-110",
  },
  variants: {
    color: {
      violet: {
        range: "bg-violet-600 dark:bg-violet-500",
        thumb: "border-violet-600 dark:border-violet-400 focus-visible:ring-violet-500",
      },
      rose: {
        range: "bg-rose-600 dark:bg-rose-500",
        thumb: "border-rose-600 dark:border-rose-400 focus-visible:ring-rose-500",
      },
      amber: {
        range: "bg-amber-500 dark:bg-amber-400",
        thumb: "border-amber-500 dark:border-amber-400 focus-visible:ring-amber-500",
      },
      emerald: {
        range: "bg-emerald-500 dark:bg-emerald-400",
        thumb: "border-emerald-500 dark:border-emerald-400 focus-visible:ring-emerald-500",
      },
      zinc: {
        range: "bg-zinc-600 dark:bg-zinc-400",
        thumb: "border-zinc-600 dark:border-zinc-400 focus-visible:ring-zinc-400",
      },
    },
    size: {
      sm: {
        root: "h-4",
        track: "h-1",
        thumb: "h-3 w-3",
      },
      default: {
        root: "h-5",
        track: "h-1.5",
        thumb: "h-4 w-4",
      },
      lg: {
        root: "h-6",
        track: "h-2",
        thumb: "h-5 w-5",
      },
    },
    variant: {
      default: {},
      fader: {
        track: "rounded-sm bg-zinc-200 dark:bg-zinc-900 border border-zinc-300/70 dark:border-zinc-800",
        range: "rounded-sm",
        thumb:
          "h-5 w-3 rounded-sm border border-zinc-400 dark:border-zinc-600 bg-gradient-to-b from-zinc-100 to-zinc-300 dark:from-zinc-700 dark:to-zinc-900 shadow-md after:content-[''] after:block after:w-full after:h-[2px] after:bg-current after:mt-[7px]",
      },
      tape: {
        root: "h-3",
        track: "h-2 rounded-none bg-zinc-200 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-800",
        range: "rounded-none",
        thumb:
          "h-3.5 w-1.5 rounded-none border border-zinc-400 dark:border-zinc-600 bg-zinc-100 dark:bg-zinc-300 shadow-xs active:scale-100",
      },
    },
    disabled: {
      true: {
        root: "opacity-50 pointer-events-none",
      },
    },
  },
  defaultVariants: {
    color: "violet",
    size: "default",
    variant: "default",
  },
});

export interface SliderProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue">,
    VariantProps<typeof sliderVariants> {
  value?: number;
  defaultValue?: number;
  min?: number;
  max?: number;
  step?: number;
  color?: "violet" | "rose" | "amber" | "emerald" | "zinc";
  /** Alias for color */
  accent?: "violet" | "rose" | "amber" | "emerald" | "zinc";
  onValueChange?: (value: number) => void;
  showValue?: boolean;
  label?: string;
  formatValue?: (value: number) => string;
}

export const Slider = React.forwardRef<HTMLDivElement, SliderProps>(
  (
    {
      className,
      value: controlledValue,
      defaultValue = 50,
      min = 0,
      max = 100,
      step = 1,
      disabled = false,
      size,
      variant,
      color,
      accent,
      onValueChange,
      showValue = false,
      label,
      formatValue,
      ...props
    },
    ref
  ) => {
    const [uncontrolled, setUncontrolled] = React.useState(defaultValue);
    const isControlled = controlledValue !== undefined;
    const value = isControlled ? controlledValue : uncontrolled;

    const trackRef = React.useRef<HTMLDivElement | null>(null);
    const draggingRef = React.useRef(false);

    const clampAndStep = React.useCallback(
      (raw: number) => {
        const clamped = Math.min(max, Math.max(min, raw));
        const stepped = Math.round((clamped - min) / step) * step + min;
        return Number(stepped.toFixed(6));
      },
      [min, max, step]
    );

    const commit = React.useCallback(
      (next: number) => {
        const snapped = clampAndStep(next);
        if (!isControlled) setUncontrolled(snapped);
        onValueChange?.(snapped);
      },
      [clampAndStep, isControlled, onValueChange]
    );

    const updateFromClientX = React.useCallback(
      (clientX: number) => {
        const rect = trackRef.current?.getBoundingClientRect();
        if (!rect || rect.width === 0) return;
        const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
        commit(min + ratio * (max - min));
      },
      [commit, min, max]
    );

    const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
      if (disabled) return;
      draggingRef.current = true;
      e.currentTarget.setPointerCapture(e.pointerId);
      updateFromClientX(e.clientX);
    };

    const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
      if (!draggingRef.current || disabled) return;
      updateFromClientX(e.clientX);
    };

    const handlePointerUp = () => {
      draggingRef.current = false;
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (disabled) return;
      const bigStep = step * 10;
      switch (e.key) {
        case "ArrowRight":
        case "ArrowUp":
          e.preventDefault();
          commit(value + step);
          break;
        case "ArrowLeft":
        case "ArrowDown":
          e.preventDefault();
          commit(value - step);
          break;
        case "PageUp":
          e.preventDefault();
          commit(value + bigStep);
          break;
        case "PageDown":
          e.preventDefault();
          commit(value - bigStep);
          break;
        case "Home":
          e.preventDefault();
          commit(min);
          break;
        case "End":
          e.preventDefault();
          commit(max);
          break;
      }
    };

    const pct = max === min ? 0 : Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100));
    const resolvedColor = color ?? accent ?? "violet";
    const styles = sliderVariants({ color: resolvedColor, size, variant, disabled });

    return (
      <div ref={ref} className={cn("w-full space-y-1.5", className)} {...props}>
        {(label || showValue) && (
          <div className="flex items-center justify-between gap-2 text-xs">
            {label && (
              <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-zinc-600 dark:text-zinc-400">
                {label}
              </span>
            )}
            {showValue && (
              <span className="font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
                {formatValue ? formatValue(value) : value}
              </span>
            )}
          </div>
        )}
        <div
          className={styles.root()}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
        >
          <div ref={trackRef} className={styles.track()}>
            <div className={styles.range()} style={{ width: `${pct}%` }} />
          </div>
          <div
            role="slider"
            tabIndex={disabled ? -1 : 0}
            aria-label={label}
            aria-valuemin={min}
            aria-valuemax={max}
            aria-valuenow={value}
            aria-disabled={disabled || undefined}
            onKeyDown={handleKeyDown}
            className={styles.thumb()}
            style={{ left: `${pct}%` }}
          />
        </div>
      </div>
    );
  }
);

Slider.displayName = "Slider";
