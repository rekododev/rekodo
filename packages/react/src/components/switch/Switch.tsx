import * as React from "react";
import { tv, type VariantProps } from "tailwind-variants";
import { cn } from "../../theme/utils";

export const switchVariants = tv({
  slots: {
    track:
      "relative inline-flex shrink-0 items-center rounded-full border transition-all duration-200 outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-zinc-950 cursor-pointer disabled:pointer-events-none disabled:opacity-50",
    thumb:
      "pointer-events-none block rounded-full bg-white shadow-sm transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]",
  },
  variants: {
    size: {
      sm: {
        track: "h-5 w-9 p-0.5",
        thumb: "h-3.5 w-3.5",
      },
      default: {
        track: "h-6 w-11 p-0.5",
        thumb: "h-4.5 w-4.5",
      },
      lg: {
        track: "h-7 w-13 p-0.5",
        thumb: "h-5.5 w-5.5",
      },
    },
    checked: {
      true: {
        track:
          "border-violet-600 bg-violet-600 shadow-[0_0_12px_rgba(139,92,246,0.35)] dark:border-violet-500 dark:bg-violet-600",
      },
      false: {
        track:
          "border-zinc-300 bg-zinc-200 dark:border-zinc-700 dark:bg-zinc-800",
      },
    },
  },
  compoundVariants: [
    { size: "sm", checked: true, className: { thumb: "translate-x-4" } },
    { size: "default", checked: true, className: { thumb: "translate-x-5" } },
    { size: "lg", checked: true, className: { thumb: "translate-x-6" } },
  ],
  defaultVariants: {
    size: "default",
    checked: false,
  },
});

export interface SwitchProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "onChange">,
    Omit<VariantProps<typeof switchVariants>, "checked"> {
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  label?: string;
  description?: string;
}

export const Switch = React.forwardRef<HTMLButtonElement, SwitchProps>(
  (
    {
      className,
      checked: controlledChecked,
      defaultChecked = false,
      onCheckedChange,
      size,
      disabled,
      label,
      description,
      id,
      ...props
    },
    ref
  ) => {
    const [uncontrolled, setUncontrolled] = React.useState(defaultChecked);
    const isControlled = controlledChecked !== undefined;
    const isChecked = isControlled ? controlledChecked : uncontrolled;
    const generatedId = React.useId();
    const switchId = id ?? generatedId;

    const toggle = () => {
      if (disabled) return;
      const next = !isChecked;
      if (!isControlled) setUncontrolled(next);
      onCheckedChange?.(next);
    };

    const styles = switchVariants({ size, checked: isChecked });

    const control = (
      <button
        ref={ref}
        id={switchId}
        type="button"
        role="switch"
        aria-checked={isChecked}
        disabled={disabled}
        onClick={toggle}
        className={cn(styles.track(), className)}
        {...props}
      >
        <span className={styles.thumb()} />
      </button>
    );

    if (!label && !description) return control;

    return (
      <div className="inline-flex items-center gap-3">
        {control}
        <label
          htmlFor={switchId}
          className={cn(
            "flex flex-col select-none cursor-pointer",
            disabled && "opacity-50 cursor-not-allowed"
          )}
        >
          {label && (
            <span className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
              {label}
            </span>
          )}
          {description && (
            <span className="text-xs text-zinc-500 dark:text-zinc-400">
              {description}
            </span>
          )}
        </label>
      </div>
    );
  }
);

Switch.displayName = "Switch";
