import * as React from "react";
import { cn } from "../../theme/utils";

export interface BackdropProps extends React.HTMLAttributes<HTMLDivElement> {
  pattern?: "dots" | "grid" | "none";
  noise?: boolean;
  scanlines?: boolean;
  glow?: boolean;
}

export function Backdrop({
  pattern = "dots",
  noise = false,
  scanlines = false,
  glow = true,
  className,
  children,
  ...props
}: BackdropProps) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-zinc-50/70 dark:bg-zinc-950",
        className
      )}
      {...props}
    >
      {pattern === "dots" && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-60 dark:opacity-40"
          style={{
            backgroundImage:
              "radial-gradient(rgba(113, 113, 122, 0.35) 1px, transparent 1px)",
            backgroundSize: "16px 16px",
          }}
        />
      )}

      {pattern === "grid" && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              "linear-gradient(rgba(139, 92, 246, 0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(139, 92, 246, 0.08) 1px, transparent 1px)",
            backgroundSize: "24px 24px",
          }}
        />
      )}

      {glow && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(139,92,246,0.12),transparent_65%)] dark:bg-[radial-gradient(ellipse_at_top,rgba(139,92,246,0.18),transparent_65%)]"
        />
      )}

      {noise && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.045]"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
          }}
        />
      )}

      {scanlines && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.07] dark:opacity-[0.18]"
          style={{
            backgroundImage:
              "repeating-linear-gradient(0deg, transparent 0px, transparent 1px, rgba(0,0,0,0.45) 1px, rgba(0,0,0,0.45) 2px)",
          }}
        />
      )}

      <div className="relative z-10">{children}</div>
    </div>
  );
}
