import * as React from "react";
import { tv, type VariantProps } from "tailwind-variants";
import { cn } from "../../theme/utils";
import { buttonVariants, type ButtonProps } from "../button";

/* -------------------------------------------------------------------------- */
/*                                  Spinner                                   */
/* -------------------------------------------------------------------------- */

const spinnerSizeMap = {
  xs: { ring: "h-3 w-3 border-[1.5px]", bars: "h-3 gap-[2px]", barW: "w-[2px]", dot: "h-1 w-1" },
  sm: { ring: "h-3.5 w-3.5 border-2", bars: "h-3.5 gap-[2px]", barW: "w-[2px]", dot: "h-1.5 w-1.5" },
  default: { ring: "h-4 w-4 border-2", bars: "h-4 gap-[2.5px]", barW: "w-[2.5px]", dot: "h-1.5 w-1.5" },
  lg: { ring: "h-6 w-6 border-2", bars: "h-6 gap-1", barW: "w-[3px]", dot: "h-2 w-2" },
} as const;

export type SpinnerSize = keyof typeof spinnerSizeMap;
export type SpinnerVariant = "ring" | "bars" | "dots";

export interface SpinnerProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** Visual style of the loader. Defaults to `"ring"`. */
  variant?: SpinnerVariant;
  /** Size preset. Defaults to `"default"`. */
  size?: SpinnerSize;
  /** Accessible label for screen readers. Defaults to `"Loading"`. */
  label?: string;
}

export const Spinner = React.forwardRef<HTMLSpanElement, SpinnerProps>(
  ({ className, variant = "ring", size = "default", label = "Loading", ...props }, ref) => {
    const s = spinnerSizeMap[size];

    return (
      <span
        ref={ref}
        role="status"
        aria-label={label}
        className={cn("inline-flex items-center justify-center shrink-0", className)}
        {...props}
      >
        {variant === "ring" && (
          <span
            aria-hidden="true"
            className={cn(
              "inline-block rounded-full border-current border-t-transparent animate-spin",
              s.ring
            )}
          />
        )}

        {variant === "bars" && (
          <span aria-hidden="true" className={cn("inline-flex items-end", s.bars)}>
            {[0, 140, 280].map((delay, i) => (
              <span
                key={i}
                className={cn("h-full rounded-full bg-current origin-bottom", s.barW)}
                style={{
                  animation: "rkd-eq-bar 0.75s ease-in-out infinite",
                  animationDelay: `${delay}ms`,
                }}
              />
            ))}
          </span>
        )}

        {variant === "dots" && (
          <span aria-hidden="true" className="inline-flex items-center gap-1">
            {[0, 150, 300].map((delay, i) => (
              <span
                key={i}
                className={cn("rounded-full bg-current animate-pulse", s.dot)}
                style={{ animationDelay: `${delay}ms` }}
              />
            ))}
          </span>
        )}
      </span>
    );
  }
);

Spinner.displayName = "Spinner";

/* -------------------------------------------------------------------------- */
/*                                SubmitButton                                */
/* -------------------------------------------------------------------------- */

export type SubmitStatus = "idle" | "loading" | "success" | "error";

export interface SubmitButtonProps extends Omit<ButtonProps, "asChild"> {
  /** Current submission lifecycle state. Defaults to `"idle"`. */
  status?: SubmitStatus;
  /** Label shown while `status === "loading"`. */
  loadingText?: React.ReactNode;
  /** Label shown when `status === "success"`. */
  successText?: React.ReactNode;
  /** Label shown when `status === "error"`. */
  errorText?: React.ReactNode;
  /** Spinner style used during the loading state. Defaults to `"ring"`. */
  spinnerVariant?: SpinnerVariant;
}

export const SubmitButton = React.forwardRef<HTMLButtonElement, SubmitButtonProps>(
  (
    {
      className,
      variant = "default",
      size = "default",
      status = "idle",
      loadingText = "Submitting...",
      successText = "Saved",
      errorText = "Failed",
      spinnerVariant = "ring",
      disabled,
      children,
      ...props
    },
    ref
  ) => {
    const isLoading = status === "loading";
    const isSuccess = status === "success";
    const isError = status === "error";

    const statusOverrideClass = isSuccess
      ? "bg-emerald-600 text-white hover:bg-emerald-500 border-emerald-500/60 shadow-md shadow-emerald-600/20 dark:bg-emerald-600 dark:hover:bg-emerald-500"
      : isError
      ? "bg-rose-600 text-white hover:bg-rose-500 border-rose-500/60 shadow-md shadow-rose-600/20 dark:bg-rose-600 dark:hover:bg-rose-500"
      : "";

    return (
      <button
        ref={ref}
        type={props.type ?? "submit"}
        disabled={disabled || isLoading}
        aria-busy={isLoading || undefined}
        data-status={status}
        className={cn(
          buttonVariants({ variant, size }),
          statusOverrideClass,
          isLoading && "cursor-wait",
          className
        )}
        {...props}
      >
        {isLoading && (
          <>
            <Spinner variant={spinnerVariant} size={size === "lg" ? "default" : "sm"} />
            <span>{loadingText}</span>
          </>
        )}

        {isSuccess && (
          <>
            <svg
              aria-hidden="true"
              viewBox="0 0 16 16"
              fill="none"
              className="h-4 w-4 shrink-0"
            >
              <path
                d="M3.5 8.5L6.5 11.5L12.5 4.5"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span>{successText}</span>
          </>
        )}

        {isError && (
          <>
            <svg
              aria-hidden="true"
              viewBox="0 0 16 16"
              fill="none"
              className="h-4 w-4 shrink-0"
            >
              <path
                d="M4.5 4.5L11.5 11.5M11.5 4.5L4.5 11.5"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
            <span>{errorText}</span>
          </>
        )}

        {status === "idle" && children}
      </button>
    );
  }
);

SubmitButton.displayName = "SubmitButton";

/* -------------------------------------------------------------------------- */
/*                                LoadingState                                */
/* -------------------------------------------------------------------------- */

export const loadingStateVariants = tv({
  base: "flex items-center justify-center text-zinc-500 dark:text-zinc-400",
  variants: {
    variant: {
      inline: "gap-2.5 text-sm",
      card: "flex-col gap-3 rounded-xl border border-zinc-200 dark:border-zinc-800/80 bg-zinc-50/70 dark:bg-zinc-950/80 px-6 py-10 text-center",
    },
  },
  defaultVariants: {
    variant: "inline",
  },
});

export interface LoadingStateProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof loadingStateVariants> {
  /** Primary loading message. */
  label?: React.ReactNode;
  /** Optional secondary mono caption (shown in `card` variant). */
  description?: React.ReactNode;
  /** Spinner style. Defaults to `"bars"`. */
  spinnerVariant?: SpinnerVariant;
  /** Spinner size. Defaults to `"default"`. */
  spinnerSize?: SpinnerSize;
}

export const LoadingState = React.forwardRef<HTMLDivElement, LoadingStateProps>(
  (
    {
      className,
      variant = "inline",
      label = "Loading...",
      description,
      spinnerVariant = "bars",
      spinnerSize,
      ...props
    },
    ref
  ) => {
    const resolvedSize = spinnerSize ?? (variant === "card" ? "lg" : "sm");

    return (
      <div
        ref={ref}
        role="status"
        aria-live="polite"
        className={cn(loadingStateVariants({ variant }), className)}
        {...props}
      >
        <Spinner
          variant={spinnerVariant}
          size={resolvedSize}
          className="text-violet-500"
        />
        <div className={cn(variant === "card" ? "space-y-1" : "flex items-center gap-2")}>
          {label && (
            <p className="font-mono text-xs uppercase tracking-wider text-zinc-700 dark:text-zinc-300">
              {label}
            </p>
          )}
          {description && (
            <p className="text-xs text-zinc-500 dark:text-zinc-500">{description}</p>
          )}
        </div>
      </div>
    );
  }
);

LoadingState.displayName = "LoadingState";
