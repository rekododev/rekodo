import * as React from "react";
import { cn } from "../../theme/utils";

export interface LyricLine {
  id?: string;
  /** Timestamp in seconds for time-synced playback. */
  time?: number;
  /** Primary lyric text. */
  text: string;
  /** Optional secondary translation line (e.g. English under Japanese). */
  translation?: string;
  /** Optional section marker rendered above this line (e.g. "Verse 1", "Chorus"). */
  section?: string;
}

export interface LyricsProps extends React.HTMLAttributes<HTMLDivElement> {
  lines: LyricLine[];
  /** Explicit active line index (takes precedence over currentTime). */
  activeIndex?: number;
  /** Current playback time in seconds (auto-matches the latest line with time <= currentTime). */
  currentTime?: number;
  /** Callback fired when a user clicks a lyric line (e.g. to seek). */
  onSelectLine?: (line: LyricLine, index: number) => void;
  /** Synced mode highlights & focuses the active line; sheet mode renders a printed liner sheet. */
  mode?: "synced" | "sheet";
  /** Optional song title shown in the header. */
  title?: string;
  /** Optional artist or lyricist credit shown in the header. */
  artist?: string;
  /** Displays secondary translation lines when present. */
  showTranslations?: boolean;
  /** Accent color for active indicator and section labels. */
  accent?: "violet" | "rose";
  /** Maximum height of the scrollable lyric viewport. */
  maxHeight?: number | string;
}

export const Lyrics = React.forwardRef<HTMLDivElement, LyricsProps>(
  (
    {
      className,
      lines,
      activeIndex: explicitActiveIndex,
      currentTime,
      onSelectLine,
      mode = "synced",
      title,
      artist,
      showTranslations = true,
      accent = "violet",
      maxHeight = 360,
      ...props
    },
    ref
  ) => {
    const isSynced = mode === "synced";
    const isRose = accent === "rose";

    const resolvedActiveIndex = React.useMemo(() => {
      if (!isSynced) return -1;
      if (explicitActiveIndex !== undefined) return explicitActiveIndex;
      if (currentTime === undefined) return -1;
      let match = -1;
      for (let i = 0; i < lines.length; i++) {
        const t = lines[i]?.time;
        if (t !== undefined && t <= currentTime) {
          match = i;
        }
      }
      return match;
    }, [isSynced, explicitActiveIndex, currentTime, lines]);

    return (
      <div
        ref={ref}
        className={cn(
          "flex flex-col overflow-hidden border border-zinc-200 dark:border-zinc-800/90 bg-white dark:bg-zinc-950",
          isSynced ? "rounded-xl" : "rounded-none",
          className
        )}
        {...props}
      >
        {(title || artist) && (
          <div className="flex items-center justify-between gap-4 border-b border-zinc-200 dark:border-zinc-900 px-5 py-3.5 bg-zinc-50/70 dark:bg-black/50">
            <div className="min-w-0">
              {title && (
                <h3 className="truncate text-sm font-black uppercase tracking-wider text-zinc-950 dark:text-white">
                  {title}
                </h3>
              )}
              {artist && (
                <p className="truncate font-mono text-[11px] text-zinc-500">
                  {artist}
                </p>
              )}
            </div>
            <span className="shrink-0 font-mono text-[10px] uppercase tracking-widest text-zinc-400 dark:text-zinc-600">
              {isSynced ? "Synced" : "Liner Sheet"}
            </span>
          </div>
        )}

        <div
          style={{ maxHeight }}
          className="overflow-y-auto rkd-scrollbar px-5 py-6 space-y-4"
        >
          {lines.map((line, idx) => {
            const isActive = isSynced && idx === resolvedActiveIndex;
            const isPast =
              isSynced && resolvedActiveIndex >= 0 && idx < resolvedActiveIndex;
            const isInteractive = Boolean(onSelectLine);
            const LineTag = isInteractive ? "button" : "div";

            return (
              <React.Fragment key={line.id ?? idx}>
                {line.section && (
                  <div
                    className={cn(
                      "pt-2 first:pt-0 font-mono text-[10px] font-bold uppercase tracking-[0.22em]",
                      isRose
                        ? "text-rose-600 dark:text-rose-500"
                        : "text-violet-600 dark:text-violet-400"
                    )}
                  >
                    [ {line.section} ]
                  </div>
                )}

                <LineTag
                  type={isInteractive ? "button" : undefined}
                  onClick={
                    isInteractive ? () => onSelectLine?.(line, idx) : undefined
                  }
                  className={cn(
                    "group relative block w-full text-left transition-all duration-200",
                    isInteractive && "cursor-pointer",
                    isSynced && "pl-3.5"
                  )}
                >
                  {isSynced && (
                    <span
                      aria-hidden="true"
                      className={cn(
                        "absolute left-0 top-1 bottom-1 w-0.5 transition-all duration-200",
                        isActive
                          ? isRose
                            ? "bg-rose-500"
                            : "bg-violet-500"
                          : "bg-transparent group-hover:bg-zinc-300 dark:group-hover:bg-zinc-700"
                      )}
                    />
                  )}

                  <p
                    className={cn(
                      "leading-snug transition-colors duration-200",
                      isSynced
                        ? isActive
                          ? "text-lg sm:text-xl font-extrabold tracking-tight text-zinc-950 dark:text-white"
                          : isPast
                          ? "text-base font-semibold text-zinc-400 dark:text-zinc-600 group-hover:text-zinc-600 dark:group-hover:text-zinc-400"
                          : "text-base font-semibold text-zinc-500 dark:text-zinc-400 group-hover:text-zinc-900 dark:group-hover:text-zinc-200"
                        : "font-serif text-base sm:text-lg text-zinc-800 dark:text-zinc-200"
                    )}
                  >
                    {line.text}
                  </p>

                  {showTranslations && line.translation && (
                    <p
                      className={cn(
                        "mt-1 font-mono text-xs transition-colors duration-200",
                        isSynced && !isActive
                          ? "text-zinc-400 dark:text-zinc-600"
                          : "text-zinc-500 dark:text-zinc-400"
                      )}
                    >
                      {line.translation}
                    </p>
                  )}
                </LineTag>
              </React.Fragment>
            );
          })}
        </div>
      </div>
    );
  }
);

Lyrics.displayName = "Lyrics";
