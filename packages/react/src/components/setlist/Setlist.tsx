import * as React from "react";
import { cn } from "../../theme/utils";
import { Equalizer } from "../equalizer";

export type SetlistEntryType = "song" | "encore" | "interlude";

export interface SetlistEntry {
  id: string;
  title: string;
  /** Entry kind: regular song, encore divider, or instrumental interlude (SE). */
  type?: SetlistEntryType;
  /** Duration string (e.g. "04:12"). */
  duration?: string;
  /** Tempo in beats per minute (e.g. 138). */
  bpm?: number;
  /** Musical key (e.g. "Em", "F#m"). */
  musicalKey?: string;
  /** Guitar/instrument tuning or capo note (e.g. "DADGAD", "Capo 2", "Drop D"). */
  tuning?: string;
  /** Short stage cue or transition note (e.g. "Segue into next", "Fuzz intro"). */
  note?: string;
  /** Marks the song as already performed. */
  played?: boolean;
}

export interface SetlistProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Ordered list of main set songs and cues. */
  entries: SetlistEntry[];
  /** Optional bonus encore songs played after the main set. */
  encore?: SetlistEntry[];
  /** Custom label for the encore divider (defaults to "Encore"). */
  encoreLabel?: string;
  /** Currently active / cued entry ID. */
  activeId?: string;
  /** Shows animated equalizer bars on the active entry when true. */
  isPlaying?: boolean;
  /** Callback when a song row is clicked. */
  onSelectEntry?: (entry: SetlistEntry, index: number) => void;
  /** Show, tour, or artist title. */
  title?: string;
  /** Live house / venue name (e.g. "SHELTER · Shimokitazawa"). */
  venue?: string;
  /** Show date or doors time (e.g. "2026.11.30 · 20:00"). */
  date?: string;
  /** Visual style: "stage" = sharp gig-sheet frame, "minimal" = compact hairline list. */
  variant?: "stage" | "minimal";
  /** Accent color for active spine, markers, and highlights. */
  accent?: "rose" | "violet";
  /** Shows subtle gaffer-tape corner strips on the stage variant. */
  tape?: boolean;
  /** Shows tuning, BPM, and key tags when present on entries. */
  showMeta?: boolean;
}

export const Setlist = React.forwardRef<HTMLDivElement, SetlistProps>(
  (
    {
      className,
      entries,
      encore,
      encoreLabel = "Encore",
      activeId,
      isPlaying = false,
      onSelectEntry,
      title = "Tonight's Setlist",
      venue,
      date,
      variant = "stage",
      accent = "rose",
      tape = false,
      showMeta = true,
      ...props
    },
    ref
  ) => {
    const isStage = variant === "stage";
    const isRose = accent === "rose";

    // Combine main entries and optional encore entries into a unified render list
    const combinedEntries: SetlistEntry[] = React.useMemo(() => {
      if (!encore || encore.length === 0) return entries;
      return [
        ...entries,
        {
          id: "__smk_encore_divider__",
          title: encoreLabel,
          type: "encore",
        },
        ...encore,
      ];
    }, [entries, encore, encoreLabel]);

    const songCount = combinedEntries.filter(
      (e) => !e.type || e.type === "song" || e.type === "interlude"
    ).length;

    let songIndex = 0;

    return (
      <div
        ref={ref}
        className={cn(
          "relative w-full transition-colors",
          isStage
            ? "rounded-none border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950"
            : "rounded-xl border border-zinc-200 dark:border-zinc-800/80 bg-white dark:bg-zinc-950/60 overflow-hidden",
          className
        )}
        {...props}
      >
        {/* Subtle gaffer-tape corners (stage variant only, opt-in) */}
        {isStage && tape && (
          <>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-2 -left-3 h-4 w-10 -rotate-12 bg-zinc-300/70 dark:bg-zinc-800/90 border border-zinc-400/30 dark:border-zinc-700/60"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-2 -right-3 h-4 w-10 rotate-12 bg-zinc-300/70 dark:bg-zinc-800/90 border border-zinc-400/30 dark:border-zinc-700/60"
            />
          </>
        )}

        {/* Header */}
        {(title || venue || date) && (
          <div
            className={cn(
              "relative border-b border-zinc-200 dark:border-zinc-800/90 px-5 py-4",
              isStage && "pl-6"
            )}
          >
            {isStage && (
              <span
                aria-hidden="true"
                className={cn(
                  "absolute left-0 top-0 bottom-0 w-1",
                  isRose ? "bg-rose-600" : "bg-violet-600"
                )}
              />
            )}

            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div className="min-w-0">
                {venue && (
                  <div
                    className={cn(
                      "font-mono text-[10px] font-bold uppercase tracking-[0.22em] mb-1",
                      isRose
                        ? "text-rose-600 dark:text-rose-500"
                        : "text-violet-600 dark:text-violet-400"
                    )}
                  >
                    {venue}
                  </div>
                )}
                {title && (
                  <h3
                    className={cn(
                      "truncate text-zinc-950 dark:text-white",
                      isStage
                        ? "text-xl sm:text-2xl font-black italic uppercase tracking-tight"
                        : "text-sm font-bold uppercase tracking-wider"
                    )}
                  >
                    {title}
                  </h3>
                )}
              </div>

              <div className="flex flex-col items-end gap-0.5 font-mono text-[10px] uppercase tracking-wider text-zinc-500 dark:text-zinc-500 shrink-0">
                {date && <span>{date}</span>}
                <span>
                  {songCount} {songCount === 1 ? "Song" : "Songs"}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Entries */}
        <ol role="list" className="divide-y divide-zinc-200/70 dark:divide-zinc-900">
          {combinedEntries.map((entry, idx) => {
            const entryType = entry.type ?? "song";

            // Encore / Section divider row
            if (entryType === "encore") {
              return (
                <li
                  key={entry.id}
                  className="flex items-center gap-3 bg-zinc-50 dark:bg-zinc-900/50 px-5 py-2 select-none"
                >
                  <span
                    className={cn(
                      "h-px flex-1",
                      isRose ? "bg-rose-600/30" : "bg-violet-600/30"
                    )}
                  />
                  <span
                    className={cn(
                      "font-mono text-[10px] font-black uppercase tracking-[0.28em]",
                      isRose
                        ? "text-rose-600 dark:text-rose-500"
                        : "text-violet-600 dark:text-violet-400"
                    )}
                  >
                    {entry.title}
                  </span>
                  <span
                    className={cn(
                      "h-px flex-1",
                      isRose ? "bg-rose-600/30" : "bg-violet-600/30"
                    )}
                  />
                </li>
              );
            }

            songIndex += 1;
            const displayNumber = String(songIndex).padStart(2, "0");
            const isActive = entry.id === activeId;
            const isInteractive = Boolean(onSelectEntry);
            const RowTag = isInteractive ? "button" : "div";

            return (
              <li key={entry.id}>
                <RowTag
                  type={isInteractive ? "button" : undefined}
                  onClick={
                    isInteractive ? () => onSelectEntry?.(entry, idx) : undefined
                  }
                  className={cn(
                    "group relative flex w-full items-center gap-3.5 px-5 py-3.5 text-left transition-colors",
                    isInteractive && "cursor-pointer",
                    isActive
                      ? isRose
                        ? "bg-rose-600/8 dark:bg-rose-600/12"
                        : "bg-violet-600/8 dark:bg-violet-600/12"
                      : isInteractive &&
                          "hover:bg-zinc-50 dark:hover:bg-zinc-900/60"
                  )}
                >
                  {/* Active left spine */}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className={cn(
                        "absolute left-0 top-0 bottom-0 w-1",
                        isRose ? "bg-rose-600" : "bg-violet-500"
                      )}
                    />
                  )}

                  {/* Index or Equalizer */}
                  <div className="flex w-6 shrink-0 items-center justify-center">
                    {isActive && isPlaying ? (
                      <Equalizer
                        isPlaying
                        size="sm"
                        bars={3}
                        color={isRose ? "rose" : "violet"}
                      />
                    ) : (
                      <span
                        className={cn(
                          "font-mono text-xs font-bold tabular-nums",
                          isActive
                            ? isRose
                              ? "text-rose-600 dark:text-rose-500"
                              : "text-violet-600 dark:text-violet-400"
                            : entry.played
                            ? "text-zinc-300 dark:text-zinc-700"
                            : "text-zinc-400 dark:text-zinc-600"
                        )}
                      >
                        {displayNumber}
                      </span>
                    )}
                  </div>

                  {/* Title & Stage Cue Note */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span
                        className={cn(
                          "truncate tracking-tight transition-colors",
                          isStage
                            ? "text-sm sm:text-base font-black uppercase"
                            : "text-sm font-semibold",
                          isActive
                            ? "text-zinc-950 dark:text-white"
                            : entry.played
                            ? "text-zinc-400 dark:text-zinc-600 line-through decoration-zinc-400/60 dark:decoration-zinc-700"
                            : "text-zinc-900 dark:text-zinc-100"
                        )}
                      >
                        {entry.title}
                      </span>
                      {entryType === "interlude" && (
                        <span className="shrink-0 font-mono text-[9px] font-bold uppercase tracking-widest text-zinc-400 dark:text-zinc-600 border border-zinc-200 dark:border-zinc-800 px-1.5 py-0.5">
                          SE
                        </span>
                      )}
                    </div>
                    {entry.note && (
                      <p className="mt-0.5 truncate font-mono text-[11px] text-zinc-500 dark:text-zinc-500">
                        {entry.note}
                      </p>
                    )}
                  </div>

                  {/* Live Stage Meta: Tuning / Key / BPM */}
                  {showMeta && (entry.tuning || entry.musicalKey || entry.bpm) && (
                    <div className="hidden sm:flex items-center gap-1.5 shrink-0">
                      {entry.tuning && (
                        <span className="border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-black/60 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-zinc-600 dark:text-zinc-400">
                          {entry.tuning}
                        </span>
                      )}
                      {entry.musicalKey && (
                        <span className="border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-black/60 px-1.5 py-0.5 font-mono text-[10px] text-zinc-500 dark:text-zinc-400">
                          {entry.musicalKey}
                        </span>
                      )}
                      {entry.bpm && (
                        <span className="font-mono text-[10px] tabular-nums text-zinc-400 dark:text-zinc-500">
                          {entry.bpm} BPM
                        </span>
                      )}
                    </div>
                  )}

                  {/* Duration */}
                  {entry.duration && (
                    <span className="shrink-0 font-mono text-xs tabular-nums text-zinc-500 dark:text-zinc-500">
                      {entry.duration}
                    </span>
                  )}
                </RowTag>
              </li>
            );
          })}
        </ol>
      </div>
    );
  }
);

Setlist.displayName = "Setlist";
