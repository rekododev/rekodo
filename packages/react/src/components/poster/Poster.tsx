import * as React from "react";
import { cn } from "../../theme/utils";

export type PosterAccent = "rose" | "violet";

export interface PosterFrameProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Accent color for structural lines and corner brackets. */
  accent?: PosterAccent;
  /** Renders sharp L-shaped corner brackets at top-left and bottom-right. */
  corners?: boolean;
  /** Renders a subtle vertical hairline accent along the left edge. */
  rail?: boolean;
}

export const PosterFrame = React.forwardRef<HTMLDivElement, PosterFrameProps>(
  (
    {
      className,
      accent = "rose",
      corners = true,
      rail = false,
      children,
      ...props
    },
    ref
  ) => {
    const isRose = accent === "rose";

    return (
      <div
        ref={ref}
        className={cn(
          "relative rounded-none border border-zinc-200 dark:border-zinc-900 bg-white dark:bg-zinc-950 p-6 sm:p-10",
          className
        )}
        {...props}
      >
        {corners && (
          <>
            <span
              aria-hidden="true"
              className={cn(
                "pointer-events-none absolute -top-px -left-px h-10 w-10 border-t-2 border-l-2",
                isRose ? "border-rose-600/70" : "border-violet-600/70"
              )}
            />
            <span
              aria-hidden="true"
              className={cn(
                "pointer-events-none absolute -bottom-px -right-px h-10 w-10 border-b-2 border-r-2",
                isRose ? "border-rose-600/70" : "border-violet-600/70"
              )}
            />
          </>
        )}

        {rail && (
          <span
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute -left-4 sm:-left-6 top-6 h-28 w-px",
              isRose ? "bg-rose-600/60" : "bg-violet-600/60"
            )}
          />
        )}

        <div className="relative z-10">{children}</div>
      </div>
    );
  }
);

PosterFrame.displayName = "PosterFrame";

export interface PosterHeaderProps
  extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  /** Accent color for the rule and optional eyebrow highlight. */
  accent?: PosterAccent;
  /** Small uppercase mono label above the display title. */
  eyebrow?: React.ReactNode;
  /** Main display headline (supports multi-line JSX and accent spans). */
  title: React.ReactNode;
  /** Optional supporting line below the title. */
  subtitle?: React.ReactNode;
  /** Placement of the structural accent rule. */
  rule?: "vertical" | "inline" | "none";
}

export const PosterHeader = React.forwardRef<HTMLElement, PosterHeaderProps>(
  (
    {
      className,
      accent = "rose",
      eyebrow,
      title,
      subtitle,
      rule = "vertical",
      ...props
    },
    ref
  ) => {
    const isRose = accent === "rose";

    return (
      <header
        ref={ref}
        className={cn(
          "relative",
          rule === "vertical" && "pl-5 sm:pl-6",
          className
        )}
        {...props}
      >
        {rule === "vertical" && (
          <span
            aria-hidden="true"
            className={cn(
              "absolute left-0 top-0 bottom-0 w-1",
              isRose ? "bg-rose-600" : "bg-violet-600"
            )}
          />
        )}

        {eyebrow && (
          <div className="mb-2.5 font-mono text-[10px] font-semibold uppercase tracking-[0.28em] text-zinc-500 dark:text-zinc-500">
            {eyebrow}
          </div>
        )}

        {rule === "inline" ? (
          <div className="flex items-baseline gap-4">
            <h2 className="text-4xl sm:text-5xl md:text-6xl font-black italic tracking-tighter uppercase leading-[0.88] text-zinc-950 dark:text-white">
              {title}
            </h2>
            <span
              aria-hidden="true"
              className={cn(
                "h-1 flex-1",
                isRose ? "bg-rose-600/50" : "bg-violet-600/50"
              )}
            />
          </div>
        ) : (
          <h2 className="text-4xl sm:text-5xl md:text-6xl font-black italic tracking-tighter uppercase leading-[0.88] text-zinc-950 dark:text-white">
            {title}
          </h2>
        )}

        {subtitle && (
          <p className="mt-3 max-w-md text-sm text-zinc-600 dark:text-zinc-400">
            {subtitle}
          </p>
        )}
      </header>
    );
  }
);

PosterHeader.displayName = "PosterHeader";

export interface PosterFieldProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Optional step index prefix (e.g. "01", "02"). */
  index?: string;
  /** Accessible field label. */
  label: string;
  /** Optional quiet right-aligned helper text. */
  hint?: string;
  /** Associates the label with its input control. */
  htmlFor?: string;
  /** Accent color for the numeric index. */
  accent?: PosterAccent;
  /** Validation error message displayed beneath the field. */
  error?: string;
}

export const PosterField = React.forwardRef<HTMLDivElement, PosterFieldProps>(
  (
    {
      className,
      index,
      label,
      hint,
      htmlFor,
      accent = "rose",
      error,
      children,
      ...props
    },
    ref
  ) => {
    const isRose = accent === "rose";

    return (
      <div ref={ref} className={cn("flex flex-col gap-2", className)} {...props}>
        <div className="flex items-baseline justify-between gap-3">
          <label
            htmlFor={htmlFor}
            className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-zinc-600 dark:text-zinc-400"
          >
            {index && (
              <span
                className={cn(
                  "font-mono font-bold",
                  isRose ? "text-rose-600" : "text-violet-500"
                )}
              >
                {index}_
              </span>
            )}
            <span>{label}</span>
          </label>
          {hint && (
            <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-500 dark:text-zinc-600">
              {hint}
            </span>
          )}
        </div>
        {children}
        {error && (
          <p role="alert" className="text-xs font-medium text-rose-500">
            {error}
          </p>
        )}
      </div>
    );
  }
);

PosterField.displayName = "PosterField";
