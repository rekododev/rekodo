import * as React from "react";
import { tv, type VariantProps } from "tailwind-variants";
import { cn } from "../../theme/utils";

export const emptyStateVariants = tv({
  base: "flex flex-col items-center justify-center text-center",
  variants: {
    variant: {
      default:
        "p-8 rounded-2xl border border-dashed border-zinc-300 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-950/40",
      minimal: "py-10 px-6",
    },
  },
  defaultVariants: {
    variant: "default",
  },
});

export interface EmptyStateProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof emptyStateVariants> {
  icon?: React.ReactNode;
  title?: string;
  description?: string;
  action?: React.ReactNode;
}

export function EmptyState({
  variant = "default",
  icon,
  title,
  description,
  action,
  className,
  ...props
}: EmptyStateProps) {
  const isMinimal = variant === "minimal";

  return (
    <div
      className={cn(emptyStateVariants({ variant }), className)}
      {...props}
    >
      {icon &&
        (isMinimal ? (
          <div className="mb-3 flex items-center justify-center text-zinc-400/50 dark:text-zinc-600/70 opacity-60">
            {icon}
          </div>
        ) : (
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-400 dark:text-zinc-500 shadow-sm">
            {icon}
          </div>
        ))}

      {title && (
        <h3
          className={cn(
            isMinimal
              ? "text-xs font-medium text-zinc-500 dark:text-zinc-400"
              : "font-mono text-sm font-semibold uppercase tracking-wider text-zinc-900 dark:text-zinc-100"
          )}
        >
          {title}
        </h3>
      )}

      {description && (
        <p
          className={cn(
            "max-w-sm leading-relaxed",
            title ? "mt-1.5" : "mt-0",
            isMinimal
              ? "text-xs text-zinc-500 dark:text-zinc-500"
              : "text-xs text-zinc-500 dark:text-zinc-400"
          )}
        >
          {description}
        </p>
      )}

      {!isMinimal && action && <div className="mt-5">{action}</div>}
    </div>
  );
}
