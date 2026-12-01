import * as React from "react";
import { tv, type VariantProps } from "tailwind-variants";
import { cn } from "../../theme/utils";

interface TabsContextValue {
  value: string;
  onValueChange: (value: string) => void;
  variant: "segmented" | "underline" | "pills";
  baseId: string;
}

const TabsContext = React.createContext<TabsContextValue | null>(null);

function useTabsContext() {
  const ctx = React.useContext(TabsContext);
  if (!ctx) throw new Error("Tabs subcomponents must be used within <Tabs>.");
  return ctx;
}

export interface TabsProps extends React.HTMLAttributes<HTMLDivElement> {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  variant?: "segmented" | "underline" | "pills";
}

export function Tabs({
  value: controlledValue,
  defaultValue = "",
  onValueChange,
  variant = "segmented",
  className,
  children,
  ...props
}: TabsProps) {
  const [uncontrolled, setUncontrolled] = React.useState(defaultValue);
  const isControlled = controlledValue !== undefined;
  const value = isControlled ? controlledValue : uncontrolled;
  const baseId = React.useId();

  const handleChange = React.useCallback(
    (next: string) => {
      if (!isControlled) setUncontrolled(next);
      onValueChange?.(next);
    },
    [isControlled, onValueChange]
  );

  return (
    <TabsContext.Provider value={{ value, onValueChange: handleChange, variant, baseId }}>
      <div className={cn("w-full", className)} {...props}>
        {children}
      </div>
    </TabsContext.Provider>
  );
}

const tabsListVariants = tv({
  base: "inline-flex items-center",
  variants: {
    variant: {
      segmented:
        "rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-zinc-100/90 dark:bg-zinc-950/90 p-1 gap-1",
      underline:
        "w-full border-b border-zinc-200 dark:border-zinc-800 gap-4",
      pills: "gap-1.5",
    },
  },
  defaultVariants: {
    variant: "segmented",
  },
});

export interface TabsListProps extends React.HTMLAttributes<HTMLDivElement> {}

export const TabsList = React.forwardRef<HTMLDivElement, TabsListProps>(
  ({ className, ...props }, ref) => {
    const { variant } = useTabsContext();
    return (
      <div
        ref={ref}
        role="tablist"
        className={cn(tabsListVariants({ variant }), className)}
        {...props}
      />
    );
  }
);
TabsList.displayName = "TabsList";

const tabsTriggerVariants = tv({
  base: "inline-flex items-center justify-center gap-1.5 whitespace-nowrap text-xs font-medium transition-all outline-none focus-visible:ring-2 focus-visible:ring-violet-500 disabled:pointer-events-none disabled:opacity-40 cursor-pointer",
  variants: {
    variant: {
      segmented: "rounded-lg px-3 py-1.5",
      underline: "relative pb-2.5 pt-1 text-sm border-b-2 -mb-px rounded-none",
      pills: "rounded-full px-3.5 py-1.5 border",
    },
    active: {
      true: "",
      false: "",
    },
  },
  compoundVariants: [
    {
      variant: "segmented",
      active: true,
      className:
        "bg-white dark:bg-zinc-800 text-zinc-950 dark:text-white shadow-xs",
    },
    {
      variant: "segmented",
      active: false,
      className:
        "text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200",
    },
    {
      variant: "underline",
      active: true,
      className:
        "border-violet-600 dark:border-violet-500 text-violet-600 dark:text-violet-400 font-semibold",
    },
    {
      variant: "underline",
      active: false,
      className:
        "border-transparent text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200",
    },
    {
      variant: "pills",
      active: true,
      className:
        "border-violet-500/40 bg-violet-500/15 text-violet-700 dark:text-violet-300 font-semibold",
    },
    {
      variant: "pills",
      active: false,
      className:
        "border-zinc-200 dark:border-zinc-800 bg-transparent text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-900 hover:text-zinc-900 dark:hover:text-zinc-100",
    },
  ],
});

export interface TabsTriggerProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    Omit<VariantProps<typeof tabsTriggerVariants>, "variant" | "active"> {
  value: string;
}

export const TabsTrigger = React.forwardRef<HTMLButtonElement, TabsTriggerProps>(
  ({ value, className, onClick, ...props }, ref) => {
    const ctx = useTabsContext();
    const isActive = ctx.value === value;
    return (
      <button
        ref={ref}
        type="button"
        role="tab"
        id={`${ctx.baseId}-tab-${value}`}
        aria-selected={isActive}
        aria-controls={`${ctx.baseId}-panel-${value}`}
        data-state={isActive ? "active" : "inactive"}
        onClick={(e) => {
          ctx.onValueChange(value);
          onClick?.(e);
        }}
        className={cn(
          tabsTriggerVariants({ variant: ctx.variant, active: isActive }),
          className
        )}
        {...props}
      />
    );
  }
);
TabsTrigger.displayName = "TabsTrigger";

export interface TabsContentProps extends React.HTMLAttributes<HTMLDivElement> {
  value: string;
}

export const TabsContent = React.forwardRef<HTMLDivElement, TabsContentProps>(
  ({ value, className, ...props }, ref) => {
    const ctx = useTabsContext();
    if (ctx.value !== value) return null;
    return (
      <div
        ref={ref}
        role="tabpanel"
        id={`${ctx.baseId}-panel-${value}`}
        aria-labelledby={`${ctx.baseId}-tab-${value}`}
        className={cn("mt-3 focus-visible:outline-none", className)}
        {...props}
      />
    );
  }
);
TabsContent.displayName = "TabsContent";
