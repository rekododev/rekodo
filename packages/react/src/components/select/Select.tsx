import * as React from "react";
import { createPortal } from "react-dom";
import { cn } from "../../theme/utils";

export interface SelectOption {
  value: string;
  label: string;
  description?: string;
  disabled?: boolean;
}

export interface SelectProps {
  options: SelectOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  size?: "sm" | "default" | "lg";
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

export function Select({
  options,
  value: controlledValue,
  defaultValue = "",
  onValueChange,
  placeholder = "Select an option...",
  size = "default",
  disabled = false,
  invalid = false,
  className,
  "aria-label": ariaLabel,
}: SelectProps) {
  const [uncontrolled, setUncontrolled] = React.useState(defaultValue);
  const [open, setOpen] = React.useState(false);
  const [highlightedIndex, setHighlightedIndex] = React.useState<number>(-1);
  const [coords, setCoords] = React.useState<{ top: number; left: number; width: number } | null>(
    null
  );

  const triggerRef = React.useRef<HTMLButtonElement | null>(null);
  const listboxRef = React.useRef<HTMLUListElement | null>(null);
  const listboxId = React.useId();

  const isControlled = controlledValue !== undefined;
  const currentValue = isControlled ? controlledValue : uncontrolled;
  const selectedOption = options.find((o) => o.value === currentValue);

  const selectOption = React.useCallback(
    (opt: SelectOption) => {
      if (opt.disabled) return;
      if (!isControlled) setUncontrolled(opt.value);
      onValueChange?.(opt.value);
      setOpen(false);
    },
    [isControlled, onValueChange]
  );

  const updatePosition = React.useCallback(() => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    setCoords({
      top: rect.bottom + window.scrollY + 6,
      left: rect.left + window.scrollX,
      width: rect.width,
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
        !listboxRef.current?.contains(target)
      ) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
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

  const handleTriggerKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) {
        setOpen(true);
        const currentIdx = options.findIndex((o) => o.value === currentValue);
        setHighlightedIndex(currentIdx >= 0 ? currentIdx : 0);
        return;
      }
      const delta = e.key === "ArrowDown" ? 1 : -1;
      setHighlightedIndex((prev) => {
        const next = (prev + delta + options.length) % options.length;
        return next;
      });
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (open && highlightedIndex >= 0 && options[highlightedIndex]) {
        selectOption(options[highlightedIndex]);
      } else {
        setOpen((prev) => !prev);
      }
    }
  };

  return (
    <div className={cn("relative w-full", className)}>
      <button
        ref={triggerRef}
        type="button"
        role="combobox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-label={ariaLabel}
        aria-invalid={invalid || undefined}
        disabled={disabled}
        onClick={() => setOpen((prev) => !prev)}
        onKeyDown={handleTriggerKeyDown}
        className={cn(
          "flex w-full items-center justify-between gap-2 border bg-white text-zinc-950 transition-all duration-200 outline-none cursor-pointer",
          "dark:bg-zinc-900/70 dark:text-zinc-50",
          "border-zinc-200 hover:border-zinc-300 dark:border-zinc-800 dark:hover:border-zinc-700",
          "focus-visible:ring-2 focus-visible:ring-violet-500/30 focus-visible:border-violet-500",
          open && "border-violet-500 ring-2 ring-violet-500/25",
          invalid &&
            "border-rose-500/70 focus-visible:border-rose-500 focus-visible:ring-rose-500/25",
          disabled && "opacity-50 pointer-events-none cursor-not-allowed",
          triggerSizeMap[size]
        )}
      >
        <span
          className={cn(
            "truncate",
            !selectedOption && "text-zinc-400 dark:text-zinc-500"
          )}
        >
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <svg
          className={cn(
            "h-4 w-4 shrink-0 text-zinc-400 transition-transform duration-200",
            open && "rotate-180 text-violet-500"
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

      {open &&
        coords !== null &&
        typeof document !== "undefined" &&
        createPortal(
          <ul
            ref={listboxRef}
            id={listboxId}
            role="listbox"
            style={{
              position: "absolute",
              top: coords.top,
              left: coords.left,
              width: coords.width,
            }}
            className="z-[9999] max-h-60 overflow-y-auto rkd-scrollbar rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-1.5 shadow-2xl shadow-black/20 dark:shadow-black/70 animate-in fade-in-50 zoom-in-95 duration-100"
          >
            {options.map((opt, idx) => {
              const isSelected = opt.value === currentValue;
              const isHighlighted = idx === highlightedIndex;
              return (
                <li
                  key={opt.value}
                  role="option"
                  aria-selected={isSelected}
                  aria-disabled={opt.disabled || undefined}
                  onMouseEnter={() => setHighlightedIndex(idx)}
                  onClick={() => selectOption(opt)}
                  className={cn(
                    "flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-sm transition-colors cursor-pointer select-none",
                    opt.disabled && "opacity-40 pointer-events-none",
                    isSelected
                      ? "bg-violet-500/10 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300 font-medium"
                      : isHighlighted
                      ? "bg-zinc-100 dark:bg-zinc-900 text-zinc-950 dark:text-zinc-100"
                      : "text-zinc-700 dark:text-zinc-300"
                  )}
                >
                  <div className="min-w-0">
                    <div className="truncate">{opt.label}</div>
                    {opt.description && (
                      <div className="truncate text-xs text-zinc-500 dark:text-zinc-400">
                        {opt.description}
                      </div>
                    )}
                  </div>
                  {isSelected && (
                    <svg
                      className="h-4 w-4 shrink-0 text-violet-600 dark:text-violet-400"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  )}
                </li>
              );
            })}
          </ul>,
          document.body
        )}
    </div>
  );
}
