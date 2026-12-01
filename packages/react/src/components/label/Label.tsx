import * as React from "react";
import { tv, type VariantProps } from "tailwind-variants";
import { cn } from "../../theme/utils";

export const labelVariants = tv({
  base: "inline-flex items-baseline gap-1.5 font-mono uppercase tracking-[0.2em] select-none leading-none",
  variants: {
    accent: {
      default: "text-zinc-700 dark:text-zinc-300",
      violet: "text-violet-600 dark:text-violet-400",
      rose: "text-rose-600 dark:text-rose-400",
      amber: "text-amber-600 dark:text-amber-300/90",
      cyan: "text-cyan-600 dark:text-cyan-400",
    },
    size: {
      sm: "text-[10px]",
      default: "text-[11px]",
      lg: "text-xs",
    },
  },
  defaultVariants: {
    accent: "default",
    size: "default",
  },
});

export interface LabelProps
  extends Omit<React.LabelHTMLAttributes<HTMLLabelElement>, "title">,
    VariantProps<typeof labelVariants> {
  /** Primary label text (e.g. "Rekodo") */
  title?: React.ReactNode;
  /** Secondary label text shown after the separator (e.g. "レコード") */
  subtitle?: React.ReactNode;
  /** Separator displayed between title and subtitle. Defaults to "//" */
  separator?: React.ReactNode;
}

export const Label = React.forwardRef<HTMLLabelElement, LabelProps>(
  (
    {
      className,
      accent,
      size,
      title,
      subtitle,
      separator = "//",
      children,
      ...props
    },
    ref
  ) => {
    const primary = title ?? children;

    return (
      <label
        ref={ref}
        className={cn(labelVariants({ accent, size }), className)}
        {...props}
      >
        {primary !== undefined && primary !== null && (
          <span className="font-semibold">{primary}</span>
        )}
        {subtitle !== undefined && subtitle !== null && (
          <>
            <span
              aria-hidden="true"
              className="opacity-45 font-normal tracking-normal"
            >
              {separator}
            </span>
            <span className="opacity-80 font-normal">{subtitle}</span>
          </>
        )}
      </label>
    );
  }
);

Label.displayName = "Label";
