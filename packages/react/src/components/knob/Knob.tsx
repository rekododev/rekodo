import * as React from "react";
import { cn } from "../../theme/utils";

export interface KnobProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  value?: number;
  defaultValue?: number;
  min?: number;
  max?: number;
  step?: number;
  size?: "sm" | "default" | "lg";
  label?: string;
  unit?: string;
  formatValue?: (value: number) => string;
  onValueChange?: (value: number) => void;
  disabled?: boolean;
}

const sizeConfig = {
  sm: { dial: "w-10 h-10", marker: "h-2 w-0.5", label: "text-[10px]" },
  default: { dial: "w-14 h-14", marker: "h-3 w-1", label: "text-[11px]" },
  lg: { dial: "w-20 h-20", marker: "h-4 w-1.5", label: "text-xs" },
};

// 270 degree rotation range (-135deg to +135deg)
const MIN_ANGLE = -135;
const MAX_ANGLE = 135;

export const Knob = React.forwardRef<HTMLDivElement, KnobProps>(
  (
    {
      value: controlledValue,
      defaultValue = 0,
      min = 0,
      max = 100,
      step = 1,
      size = "default",
      label,
      unit = "",
      formatValue,
      onValueChange,
      disabled = false,
      className,
      ...props
    },
    ref
  ) => {
    const [uncontrolled, setUncontrolled] = React.useState(defaultValue);
    const isControlled = controlledValue !== undefined;
    const value = isControlled ? controlledValue : uncontrolled;

    const dragRef = React.useRef<{ startY: number; startVal: number } | null>(null);

    const clamp = React.useCallback(
      (val: number) => {
        const clamped = Math.min(max, Math.max(min, val));
        const stepped = Math.round((clamped - min) / step) * step + min;
        return Number(stepped.toFixed(4));
      },
      [min, max, step]
    );

    const commit = React.useCallback(
      (next: number) => {
        const snapped = clamp(next);
        if (!isControlled) setUncontrolled(snapped);
        onValueChange?.(snapped);
      },
      [clamp, isControlled, onValueChange]
    );

    const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
      if (disabled) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      dragRef.current = { startY: e.clientY, startVal: value };
    };

    const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
      if (!dragRef.current || disabled) return;
      const deltaY = dragRef.current.startY - e.clientY;
      const range = max - min;
      // 150px drag for full range
      const deltaVal = (deltaY / 150) * range;
      commit(dragRef.current.startVal + deltaVal);
    };

    const handlePointerUp = () => {
      dragRef.current = null;
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (disabled) return;
      if (e.key === "ArrowUp" || e.key === "ArrowRight") {
        e.preventDefault();
        commit(value + step);
      } else if (e.key === "ArrowDown" || e.key === "ArrowLeft") {
        e.preventDefault();
        commit(value - step);
      }
    };

    const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
      if (disabled) return;
      e.preventDefault();
      const delta = e.deltaY < 0 ? step : -step;
      commit(value + delta);
    };

    const pct = max === min ? 0 : (value - min) / (max - min);
    const angle = MIN_ANGLE + pct * (MAX_ANGLE - MIN_ANGLE);
    const cfg = sizeConfig[size];

    return (
      <div
        ref={ref}
        className={cn(
          "inline-flex flex-col items-center gap-2 select-none",
          disabled && "opacity-50 pointer-events-none",
          className
        )}
        {...props}
      >
        <div
          role="slider"
          tabIndex={disabled ? -1 : 0}
          aria-label={label ?? "Rotary Knob"}
          aria-valuemin={min}
          aria-valuemax={max}
          aria-valuenow={value}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onKeyDown={handleKeyDown}
          onWheel={handleWheel}
          className={cn(
            "relative flex items-center justify-center rounded-full border-2 border-zinc-300 dark:border-zinc-700 bg-gradient-to-b from-zinc-100 to-zinc-300 dark:from-zinc-800 dark:to-zinc-900 shadow-md cursor-grab active:cursor-grabbing outline-none focus-visible:ring-2 focus-visible:ring-violet-500",
            cfg.dial
          )}
        >
          {/* Subtle knurled textured edge rim */}
          <div className="absolute inset-1 rounded-full border border-zinc-400/40 dark:border-zinc-700/60 shadow-inner" />

          {/* Indicator Dot/Marker */}
          <div
            className="absolute inset-0 flex items-start justify-center pt-1"
            style={{ transform: `rotate(${angle}deg)` }}
          >
            <span
              className={cn(
                "rounded-full bg-violet-600 dark:bg-violet-400 shadow-[0_0_6px_rgba(139,92,246,0.8)]",
                cfg.marker
              )}
            />
          </div>
        </div>

        {(label || value !== undefined) && (
          <div className="text-center">
            {label && (
              <p className={cn("font-mono font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400", cfg.label)}>
                {label}
              </p>
            )}
            <p className="font-mono text-xs tabular-nums text-zinc-900 dark:text-zinc-100 font-bold">
              {formatValue ? formatValue(value) : `${value}${unit}`}
            </p>
          </div>
        )}
      </div>
    );
  }
);
Knob.displayName = "Knob";
