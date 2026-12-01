import * as React from "react";
import { cn } from "../../theme/utils";

export type AccordionVariant = "default" | "bordered" | "separated" | "module";
export type AccordionStatusColor =
  | "emerald"
  | "violet"
  | "sky"
  | "amber"
  | "rose"
  | "zinc";

const STATUS_DOT_CLASSES: Record<AccordionStatusColor, string> = {
  emerald: "bg-emerald-500",
  violet: "bg-violet-500",
  sky: "bg-sky-500",
  amber: "bg-amber-500",
  rose: "bg-rose-500",
  zinc: "bg-zinc-400",
};

interface AccordionContextValue {
  value: string[];
  toggleItem: (value: string) => void;
  variant: AccordionVariant;
}

const AccordionContext = React.createContext<AccordionContextValue | null>(null);

function useAccordionContext() {
  const ctx = React.useContext(AccordionContext);
  if (!ctx) throw new Error("Accordion subcomponents must be used within <Accordion>");
  return ctx;
}

export interface AccordionProps extends React.HTMLAttributes<HTMLDivElement> {
  type?: "single" | "multiple";
  value?: string | string[];
  defaultValue?: string | string[];
  onValueChange?: (value: string | string[]) => void;
  variant?: AccordionVariant;
}

export function Accordion({
  type = "single",
  value: controlledValue,
  defaultValue,
  onValueChange,
  variant = "default",
  className,
  children,
  ...props
}: AccordionProps) {
  const [uncontrolledValue, setUncontrolledValue] = React.useState<string[]>(() => {
    if (defaultValue === undefined) return [];
    return Array.isArray(defaultValue) ? defaultValue : [defaultValue];
  });

  const isControlled = controlledValue !== undefined;
  const rawValue = isControlled
    ? Array.isArray(controlledValue)
      ? controlledValue
      : controlledValue
      ? [controlledValue]
      : []
    : uncontrolledValue;

  const toggleItem = React.useCallback(
    (itemValue: string) => {
      let next: string[];
      if (type === "single") {
        next = rawValue.includes(itemValue) ? [] : [itemValue];
      } else {
        next = rawValue.includes(itemValue)
          ? rawValue.filter((v) => v !== itemValue)
          : [...rawValue, itemValue];
      }

      if (!isControlled) setUncontrolledValue(next);
      onValueChange?.(type === "single" ? next[0] ?? "" : next);
    },
    [isControlled, onValueChange, rawValue, type]
  );

  return (
    <AccordionContext.Provider value={{ value: rawValue, toggleItem, variant }}>
      <div
        className={cn(
          "w-full",
          variant === "bordered" && "rounded-xl border border-zinc-200 dark:border-zinc-800 divide-y divide-zinc-200 dark:divide-zinc-800 overflow-hidden",
          variant === "separated" && "space-y-2.5",
          variant === "default" && "divide-y divide-zinc-200 dark:divide-zinc-800",
          variant === "module" && "space-y-px bg-zinc-200 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-900",
          className
        )}
        {...props}
      >
        {children}
      </div>
    </AccordionContext.Provider>
  );
}

interface AccordionItemContextValue {
  value: string;
  isOpen: boolean;
  baseId: string;
}

const AccordionItemContext = React.createContext<AccordionItemContextValue | null>(null);

export interface AccordionItemProps extends React.HTMLAttributes<HTMLDivElement> {
  value: string;
  disabled?: boolean;
}

export const AccordionItem = React.forwardRef<HTMLDivElement, AccordionItemProps>(
  ({ value, disabled, className, children, ...props }, ref) => {
    const { value: selectedValues, variant } = useAccordionContext();
    const isOpen = selectedValues.includes(value);
    const baseId = React.useId();

    return (
      <AccordionItemContext.Provider value={{ value, isOpen, baseId }}>
        <div
          ref={ref}
          data-state={isOpen ? "open" : "closed"}
          className={cn(
            variant === "separated" &&
              "rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 transition-colors",
            variant === "module" && "rounded-none bg-white dark:bg-black",
            disabled && "opacity-50 pointer-events-none",
            className
          )}
          {...props}
        >
          {children}
        </div>
      </AccordionItemContext.Provider>
    );
  }
);
AccordionItem.displayName = "AccordionItem";

export interface AccordionTriggerProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  icon?: React.ReactNode;
  /** LED indicator color (illuminates when open, dimmed when closed). */
  statusColor?: AccordionStatusColor;
  /** Optional bordered status tag displayed beside the title. */
  status?: string;
  /** Optional right-aligned monospace counter (e.g. "4 CHANNELS"). */
  count?: string | number;
}

export const AccordionTrigger = React.forwardRef<HTMLButtonElement, AccordionTriggerProps>(
  ({ className, children, icon, statusColor, status, count, ...props }, ref) => {
    const { toggleItem, variant } = useAccordionContext();
    const item = React.useContext(AccordionItemContext);
    if (!item) throw new Error("AccordionTrigger must be used inside AccordionItem");

    const isModule = variant === "module";
    const resolvedDotColor = statusColor ?? (isModule ? "emerald" : undefined);

    return (
      <button
        ref={ref}
        type="button"
        id={`${item.baseId}-trigger`}
        aria-expanded={item.isOpen}
        aria-controls={`${item.baseId}-content`}
        onClick={() => toggleItem(item.value)}
        className={cn(
          "group flex w-full items-center justify-between text-left transition-colors cursor-pointer select-none",
          isModule
            ? "px-4 py-3 hover:bg-zinc-50 dark:hover:bg-zinc-950"
            : "py-4 px-4 sm:px-5 text-sm font-semibold text-zinc-900 dark:text-zinc-100 hover:text-violet-600 dark:hover:text-violet-400",
          className
        )}
        {...props}
      >
        <span className="flex items-center gap-2.5 min-w-0">
          {resolvedDotColor && (
            <span
              aria-hidden="true"
              className={cn(
                "h-1.5 w-1.5 shrink-0 rounded-full transition-colors",
                item.isOpen
                  ? STATUS_DOT_CLASSES[resolvedDotColor]
                  : "bg-zinc-300 dark:bg-zinc-700"
              )}
            />
          )}
          {icon && (
            <span className="text-zinc-400 group-hover:text-violet-500 transition-colors shrink-0">
              {icon}
            </span>
          )}
          <span
            className={cn(
              "truncate",
              isModule &&
                "text-[10px] font-black uppercase tracking-[0.22em] text-zinc-600 dark:text-zinc-400 group-hover:text-zinc-950 dark:group-hover:text-white transition-colors"
            )}
          >
            {children}
          </span>
          {status && (
            <span
              className={cn(
                "shrink-0 border px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-widest transition-colors",
                item.isOpen
                  ? "border-zinc-300 text-zinc-700 dark:border-zinc-700 dark:text-zinc-300"
                  : "border-zinc-200 text-zinc-400 dark:border-zinc-800 dark:text-zinc-600"
              )}
            >
              {status}
            </span>
          )}
        </span>

        <span className="flex items-center gap-3 shrink-0 ml-3">
          {count !== undefined && (
            <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-500 dark:text-zinc-600">
              {count}
            </span>
          )}
          <svg
            className={cn(
              "shrink-0 text-zinc-400 dark:text-zinc-500 transition-transform duration-200 ease-out",
              isModule ? "h-3.5 w-3.5" : "h-4 w-4",
              item.isOpen &&
                (isModule
                  ? "rotate-180 text-zinc-900 dark:text-zinc-200"
                  : "rotate-180 text-violet-600 dark:text-violet-400")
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
        </span>
      </button>
    );
  }
);
AccordionTrigger.displayName = "AccordionTrigger";

export interface AccordionContentProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Removes default inner padding (useful for edge-to-edge ChannelList rows). */
  flush?: boolean;
}

export const AccordionContent = React.forwardRef<HTMLDivElement, AccordionContentProps>(
  ({ className, flush = false, children, ...props }, ref) => {
    const { variant } = useAccordionContext();
    const item = React.useContext(AccordionItemContext);
    if (!item) throw new Error("AccordionContent must be used inside AccordionItem");

    if (!item.isOpen) return null;

    const isModule = variant === "module";

    return (
      <div
        ref={ref}
        id={`${item.baseId}-content`}
        role="region"
        aria-labelledby={`${item.baseId}-trigger`}
        className={cn(
          "text-sm leading-relaxed text-zinc-600 dark:text-zinc-400 animate-in fade-in-50 duration-200",
          isModule && "border-t border-zinc-200 dark:border-zinc-900",
          flush ? "p-0" : isModule ? "p-4" : "px-4 sm:px-5 pb-4.5 pt-0",
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  }
);
AccordionContent.displayName = "AccordionContent";
