import * as React from "react";
import { tv, type VariantProps } from "tailwind-variants";
import { cn } from "../../theme/utils";

export const inputVariants = tv({
  base: "flex w-full items-center gap-2 rounded-lg border text-sm transition-all duration-200 focus-within:ring-2 focus-within:ring-violet-500/30 focus-within:border-violet-500 dark:focus-within:border-violet-500",
  variants: {
    variant: {
      default:
        "border-zinc-200 bg-white text-zinc-950 dark:border-zinc-800 dark:bg-zinc-900/70 dark:text-zinc-50 hover:border-zinc-300 dark:hover:border-zinc-700",
      subtle:
        "border-transparent bg-zinc-100 text-zinc-950 dark:bg-zinc-900 dark:text-zinc-50 hover:bg-zinc-200/70 dark:hover:bg-zinc-800/80",
      ghost:
        "border-transparent bg-transparent text-zinc-950 dark:text-zinc-50 hover:bg-zinc-100/70 dark:hover:bg-zinc-900/70",
      underline:
        "rounded-none border-0 border-b-2 border-zinc-300 dark:border-zinc-800 bg-transparent px-0 text-zinc-950 dark:text-white hover:border-zinc-400 dark:hover:border-zinc-700 focus-within:ring-0",
    },
    accent: {
      violet:
        "focus-within:border-violet-500 dark:focus-within:border-violet-500 focus-within:ring-violet-500/30",
      rose: "focus-within:border-rose-600 dark:focus-within:border-rose-600 focus-within:ring-rose-600/25",
    },
    size: {
      sm: "h-8 px-2.5 text-xs rounded-md",
      default: "h-9 px-3 text-sm rounded-lg",
      lg: "h-11 px-4 text-base rounded-xl",
      display:
        "h-14 px-0 text-2xl sm:text-3xl font-black italic tracking-tight rounded-none",
    },
    invalid: {
      true: "border-rose-500/70 dark:border-rose-500/70 focus-within:border-rose-500 focus-within:ring-rose-500/25",
    },
    disabled: {
      true: "opacity-50 pointer-events-none cursor-not-allowed",
    },
  },
  compoundVariants: [
    {
      variant: "underline",
      size: ["sm", "default", "lg"],
      class: "rounded-none px-0",
    },
    {
      variant: "underline",
      size: "lg",
      class: "h-12 text-lg font-medium",
    },
    {
      variant: "underline",
      invalid: true,
      class: "focus-within:ring-0",
    },
  ],
  defaultVariants: {
    variant: "default",
    accent: "violet",
    size: "default",
  },
});

export interface InputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "size">,
    Omit<VariantProps<typeof inputVariants>, "disabled"> {
  leftElement?: React.ReactNode;
  rightElement?: React.ReactNode;
  clearable?: boolean;
  onClear?: () => void;
  wrapperClassName?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      wrapperClassName,
      variant,
      accent,
      size,
      invalid,
      disabled,
      leftElement,
      rightElement,
      clearable,
      onClear,
      value,
      defaultValue,
      onChange,
      type = "text",
      ...props
    },
    ref
  ) => {
    const [uncontrolledValue, setUncontrolledValue] = React.useState(
      defaultValue ?? ""
    );
    const isControlled = value !== undefined;
    const currentValue = isControlled ? value : uncontrolledValue;
    const hasValue = String(currentValue ?? "").length > 0;

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (!isControlled) setUncontrolledValue(e.target.value);
      onChange?.(e);
    };

    const handleClear = () => {
      if (!isControlled) setUncontrolledValue("");
      onClear?.();
    };

    return (
      <div
        className={cn(
          inputVariants({ variant, accent, size, invalid, disabled }),
          wrapperClassName
        )}
      >
        {leftElement && (
          <span className="flex shrink-0 items-center text-zinc-400 dark:text-zinc-500">
            {leftElement}
          </span>
        )}
        <input
          ref={ref}
          type={type}
          disabled={disabled}
          value={isControlled ? value : uncontrolledValue}
          onChange={handleChange}
          aria-invalid={invalid || undefined}
          className={cn(
            "h-full w-full min-w-0 bg-transparent text-inherit outline-none placeholder:text-zinc-400 dark:placeholder:text-zinc-500 disabled:cursor-not-allowed",
            className
          )}
          {...props}
        />
        {clearable && hasValue && !disabled && (
          <button
            type="button"
            onClick={handleClear}
            aria-label="Clear input"
            className="flex shrink-0 items-center justify-center rounded p-0.5 text-zinc-400 hover:bg-zinc-200/70 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200 transition-colors cursor-pointer"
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
          </button>
        )}
        {rightElement && (
          <span className="flex shrink-0 items-center text-zinc-400 dark:text-zinc-500">
            {rightElement}
          </span>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";
