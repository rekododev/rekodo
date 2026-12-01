import * as React from "react";
import { cn } from "../../theme/utils";
import { Equalizer } from "../equalizer";

export interface TracklistItem {
  id: string;
  title: string;
  artist: string;
  duration: string;
  cover?: string;
  format?: string;
}

export interface TracklistProps extends React.HTMLAttributes<HTMLDivElement> {
  tracks: TracklistItem[];
  activeTrackId?: string;
  isPlaying?: boolean;
  onSelectTrack?: (track: TracklistItem, index: number) => void;
  title?: string;
  showCover?: boolean;
  showFormat?: boolean;
}

export function Tracklist({
  tracks,
  activeTrackId,
  isPlaying = false,
  onSelectTrack,
  title = "Side A — Tracklist",
  showCover = true,
  showFormat = true,
  className,
  ...props
}: TracklistProps) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/70 backdrop-blur-xl transition-colors",
        className
      )}
      {...props}
    >
      {title && (
        <div className="flex h-10 items-center justify-between border-b border-zinc-200 dark:border-zinc-800/80 bg-zinc-50/70 dark:bg-zinc-950/60 px-4">
          <span className="font-mono text-xs font-semibold uppercase tracking-wider text-zinc-600 dark:text-zinc-400">
            {title}
          </span>
          <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
            {tracks.length} {tracks.length === 1 ? "Track" : "Tracks"}
          </span>
        </div>
      )}

      <ul role="list" className="divide-y divide-zinc-200/70 dark:divide-zinc-800/60">
        {tracks.map((track, idx) => {
          const isActive = track.id === activeTrackId;
          const trackNumber = String(idx + 1).padStart(2, "0");

          return (
            <li key={track.id}>
              <button
                type="button"
                onClick={() => onSelectTrack?.(track, idx)}
                className={cn(
                  "group flex w-full items-center gap-3.5 px-4 py-3 text-left transition-colors cursor-pointer",
                  isActive
                    ? "bg-violet-500/10 dark:bg-violet-500/15"
                    : "hover:bg-zinc-50 dark:hover:bg-zinc-800/50"
                )}
              >
                {/* Index or Live Equalizer */}
                <div className="flex w-6 shrink-0 items-center justify-center">
                  {isActive && isPlaying ? (
                    <Equalizer isPlaying size="sm" bars={3} color="violet" />
                  ) : (
                    <span
                      className={cn(
                        "font-mono text-xs tabular-nums",
                        isActive
                          ? "font-semibold text-violet-600 dark:text-violet-400"
                          : "text-zinc-400 dark:text-zinc-500 group-hover:text-violet-500"
                      )}
                    >
                      {trackNumber}
                    </span>
                  )}
                </div>

                {/* Optional Cover Thumbnail */}
                {showCover && (
                  <div className="h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-950 flex items-center justify-center">
                    {track.cover ? (
                      <img
                        src={track.cover}
                        alt={track.title}
                        className="h-full w-full object-cover"
                        draggable={false}
                      />
                    ) : (
                      <span className="font-mono text-[9px] font-bold text-violet-500">
                        SMK
                      </span>
                    )}
                  </div>
                )}

                {/* Title & Artist */}
                <div className="min-w-0 flex-1">
                  <p
                    className={cn(
                      "truncate text-sm font-semibold tracking-tight",
                      isActive
                        ? "text-violet-700 dark:text-violet-300"
                        : "text-zinc-900 dark:text-zinc-100"
                    )}
                  >
                    {track.title}
                  </p>
                  <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">
                    {track.artist}
                  </p>
                </div>

                {/* Optional Format Pill */}
                {showFormat && track.format && (
                  <span className="hidden sm:inline-flex shrink-0 rounded-md border border-zinc-200 dark:border-zinc-800 bg-zinc-100/80 dark:bg-zinc-950/70 px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    {track.format}
                  </span>
                )}

                {/* Duration */}
                <span className="shrink-0 font-mono text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
                  {track.duration}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
