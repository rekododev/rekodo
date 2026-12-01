import * as React from "react";
import { cn } from "../../theme/utils";
import { Avatar } from "../avatar/Avatar";

export interface ZineCardProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Corner radius style ("none" | "md" | "lg" | "xl", defaults to "none"). */
  rounded?: "none" | "md" | "lg" | "xl";
  /** Optional eyebrow topic or reference (e.g. "Resonating With //"). */
  referenceLabel?: string;
  /** Primary record, artifact, or track title. */
  referenceTitle?: string;
  /** Optional href for the referenced record. */
  referenceHref?: string;
  /** Poetic quote or liner note content (rendered in serif italics). */
  quote: React.ReactNode;
  /** Author name. */
  authorName?: string;
  /** Author handle or role (e.g. "@liner_notes" or "Lead Guitar"). */
  authorMeta?: string;
  /** Author avatar URL. */
  authorAvatar?: string;
  /** Author fallback initials. */
  authorFallback?: string;
  /** Optional publication date or timestamp (e.g. "SIDE A · 1989"). */
  timestamp?: string;
  /** Accent color for the quote watermark and reference hover. */
  accent?: "rose" | "violet" | "amber";
}

const ROUNDED_CLASSES = {
  none: "rounded-none",
  md: "rounded-md",
  lg: "rounded-lg",
  xl: "rounded-xl",
};

/**
 * Literary cassette liner note & album commentary card featuring
 * an oversized quote watermark, serif italics, and author stamp footer.
 */
export const ZineCard = React.forwardRef<HTMLDivElement, ZineCardProps>(
  (
    {
      className,
      rounded = "none",
      referenceLabel = "Resonating With //",
      referenceTitle,
      referenceHref,
      quote,
      authorName,
      authorMeta,
      authorAvatar,
      authorFallback,
      timestamp,
      accent = "rose",
      ...props
    },
    ref
  ) => {
    const isRose = accent === "rose";
    const isViolet = accent === "violet";

    const accentWatermark = isRose
      ? "text-rose-600/15 dark:text-rose-600/20"
      : isViolet
      ? "text-violet-600/15 dark:text-violet-600/20"
      : "text-amber-600/15 dark:text-amber-600/20";

    const accentHover = isRose
      ? "group-hover:text-rose-600 dark:group-hover:text-rose-500"
      : isViolet
      ? "group-hover:text-violet-600 dark:group-hover:text-violet-400"
      : "group-hover:text-amber-600 dark:group-hover:text-amber-400";

    const borderHover = isRose
      ? "hover:border-rose-600/40"
      : isViolet
      ? "hover:border-violet-600/40"
      : "hover:border-amber-600/40";

    return (
      <div
        ref={ref}
        className={cn(
          "group relative flex flex-col justify-between p-6 sm:p-8 border border-zinc-200 dark:border-zinc-900 bg-white dark:bg-zinc-950 transition-all duration-300",
          ROUNDED_CLASSES[rounded],
          borderHover,
          className
        )}
        {...props}
      >
        {/* Quote watermark icon */}
        <div
          aria-hidden="true"
          className={cn("absolute top-5 right-5 pointer-events-none select-none", accentWatermark)}
        >
          <svg className="h-10 w-10 sm:h-12 sm:w-12" viewBox="0 0 24 24" fill="currentColor">
            <path d="M4.583 17.321C3.553 16.227 3 15 3 13.011c0-3.5 2.457-6.637 6.03-8.188l.893 1.378c-3.335 1.804-3.987 4.145-4.247 5.621.537-.278 1.24-.375 1.929-.311 1.804.167 3.226 1.648 3.226 3.489a3.5 3.5 0 0 1-3.5 3.5c-1.073 0-2.099-.49-2.748-1.179zm10 0C13.553 16.227 13 15 13 13.011c0-3.5 2.457-6.637 6.03-8.188l.893 1.378c-3.335 1.804-3.987 4.145-4.247 5.621.537-.278 1.24-.375 1.929-.311 1.804.167 3.226 1.648 3.226 3.489a3.5 3.5 0 0 1-3.5 3.5c-1.073 0-2.099-.49-2.748-1.179z" />
          </svg>
        </div>

        {/* Reference header */}
        {referenceTitle && (
          <div className="flex flex-col gap-1 mb-6 relative z-10">
            <span className="text-[10px] font-mono text-zinc-400 dark:text-zinc-600 uppercase tracking-widest">
              {referenceLabel}
            </span>
            {referenceHref ? (
              <a
                href={referenceHref}
                className={cn(
                  "text-lg sm:text-xl font-black uppercase italic tracking-tight text-zinc-900 dark:text-white transition-colors truncate",
                  accentHover
                )}
              >
                {referenceTitle}
              </a>
            ) : (
              <h3 className="text-lg sm:text-xl font-black uppercase italic tracking-tight text-zinc-900 dark:text-white truncate">
                {referenceTitle}
              </h3>
            )}
          </div>
        )}

        {/* Poetic Quote Body */}
        <div className="relative z-10 my-2">
          <p className="font-serif italic text-base sm:text-lg leading-relaxed text-zinc-700 dark:text-zinc-300">
            &ldquo;{quote}&rdquo;
          </p>
        </div>

        {/* Author / Timestamp Footer */}
        {(authorName || timestamp) && (
          <div className="mt-8 pt-6 border-t border-zinc-100 dark:border-zinc-900 flex items-center justify-between gap-4 relative z-10">
            <div className="flex items-center gap-3 min-w-0">
              {(authorAvatar || authorFallback) && (
                <Avatar
                  src={authorAvatar}
                  fallback={authorFallback || authorName?.slice(0, 2)}
                  variant="stamp"
                  size="sm"
                />
              )}
              <div className="min-w-0">
                {authorName && (
                  <div className="text-xs font-black uppercase tracking-wider text-zinc-900 dark:text-zinc-200 truncate">
                    {authorName}
                  </div>
                )}
                {authorMeta && (
                  <div className="font-mono text-[10px] text-zinc-400 dark:text-zinc-500 truncate">
                    {authorMeta}
                  </div>
                )}
              </div>
            </div>

            {timestamp && (
              <span className="shrink-0 font-mono text-[10px] uppercase tracking-wider text-zinc-400 dark:text-zinc-600">
                {timestamp}
              </span>
            )}
          </div>
        )}
      </div>
    );
  }
);

ZineCard.displayName = "ZineCard";
