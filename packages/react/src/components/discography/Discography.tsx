import * as React from "react";
import { cn } from "../../theme/utils";
import { AlbumArt, type AlbumArtVariant } from "../album-art";

export interface DiscographyRelease {
  id: string;
  title: string;
  year: number | string;
  /** Release type (e.g. "LP", "EP", "7\"", "Cassette", "Single", "Live"). */
  type: string;
  cover?: string | null;
  /** Cover artwork image URL alias. */
  coverSrc?: string | null;
  catalogNumber?: string;
  trackCount?: number;
  label?: string;
  href?: string;
}

export interface DiscographyProps extends React.HTMLAttributes<HTMLDivElement> {
  releases: DiscographyRelease[];
  /** Grid displays physical AlbumArt covers; list renders a compact catalog index. */
  layout?: "grid" | "list";
  /** AlbumArt packaging variant used in grid layout. */
  artVariant?: AlbumArtVariant;
  /** Currently playing/selected release ID. */
  activeId?: string;
  /** Shows playing state on the active release. */
  isPlaying?: boolean;
  /** Callback when a release is clicked or its play button is pressed. */
  onSelectRelease?: (release: DiscographyRelease) => void;
  /** Accent color for active borders and type tags. */
  accent?: "violet" | "rose";
}

export const Discography = React.forwardRef<HTMLDivElement, DiscographyProps>(
  (
    {
      className,
      releases,
      layout = "grid",
      artVariant = "sleeve",
      activeId,
      isPlaying = false,
      onSelectRelease,
      accent = "violet",
      ...props
    },
    ref
  ) => {
    const isRose = accent === "rose";

    if (layout === "list") {
      return (
        <div
          ref={ref}
          className={cn(
            "w-full border border-zinc-200 dark:border-zinc-900 bg-white dark:bg-zinc-950 divide-y divide-zinc-200 dark:divide-zinc-900",
            className
          )}
          {...props}
        >
          {releases.map((release) => {
            const isActive = release.id === activeId;
            const coverImage = release.cover ?? release.coverSrc;
            return (
              <div
                key={release.id}
                onClick={() => onSelectRelease?.(release)}
                role={onSelectRelease ? "button" : undefined}
                tabIndex={onSelectRelease ? 0 : undefined}
                onKeyDown={(e) => {
                  if (onSelectRelease && (e.key === "Enter" || e.key === " ")) {
                    e.preventDefault();
                    onSelectRelease(release);
                  }
                }}
                className={cn(
                  "group relative flex items-center gap-4 px-4 py-3 transition-colors",
                  onSelectRelease && "cursor-pointer hover:bg-zinc-50 dark:hover:bg-zinc-900/60",
                  isActive &&
                    (isRose
                      ? "bg-rose-600/8 dark:bg-rose-600/10"
                      : "bg-violet-600/8 dark:bg-violet-600/10")
                )}
              >
                {isActive && (
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute left-0 top-0 bottom-0 w-1",
                      isRose ? "bg-rose-600" : "bg-violet-500"
                    )}
                  />
                )}

                <span className="w-11 shrink-0 font-mono text-xs font-bold tabular-nums text-zinc-500">
                  {release.year}
                </span>

                <div className="h-10 w-10 shrink-0 overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-zinc-900">
                  {coverImage ? (
                    <img
                      src={coverImage}
                      alt={release.title}
                      className="h-full w-full object-cover"
                      draggable={false}
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center font-mono text-[9px] font-bold text-zinc-500">
                      {release.type}
                    </div>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-black uppercase tracking-tight text-zinc-950 dark:text-white">
                    {release.title}
                  </div>
                  <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                    {release.catalogNumber && <span>{release.catalogNumber}</span>}
                    {release.label && (
                      <>
                        {release.catalogNumber && <span>·</span>}
                        <span className="truncate">{release.label}</span>
                      </>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  {release.trackCount !== undefined && (
                    <span className="hidden sm:inline font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                      {release.trackCount} {release.trackCount === 1 ? "Track" : "Tracks"}
                    </span>
                  )}
                  <span
                    className={cn(
                      "border px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider",
                      isActive
                        ? isRose
                          ? "border-rose-600/50 text-rose-500 bg-rose-600/10"
                          : "border-violet-500/50 text-violet-400 bg-violet-500/10"
                        : "border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400"
                    )}
                  >
                    {release.type}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      );
    }

    return (
      <div
        ref={ref}
        className={cn(
          "grid w-full grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-8",
          className
        )}
        {...props}
      >
        {releases.map((release) => {
          const isActive = release.id === activeId;
          const coverImage = release.cover ?? release.coverSrc;
          return (
            <div key={release.id} className="group flex flex-col gap-3 min-w-0">
              <div className="flex justify-start">
                <AlbumArt
                  src={coverImage}
                  title={release.title}
                  subtitle={release.label}
                  catalogNumber={release.catalogNumber}
                  format={release.type}
                  variant={artVariant}
                  size="full"
                  vinylPeek={artVariant === "sleeve"}
                  isPlaying={isActive && isPlaying}
                  onPlayClick={
                    onSelectRelease ? () => onSelectRelease(release) : undefined
                  }
                  className={cn(artVariant === "sleeve" && "w-[calc(100%-1.5rem)]")}
                />
              </div>

              <div className="space-y-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={cn(
                      "font-mono text-[10px] font-bold uppercase tracking-widest",
                      isActive
                        ? isRose
                          ? "text-rose-500"
                          : "text-violet-400"
                        : "text-zinc-500"
                    )}
                  >
                    {release.year} · {release.type}
                  </span>
                  {release.catalogNumber && (
                    <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-400 dark:text-zinc-600">
                      {release.catalogNumber}
                    </span>
                  )}
                </div>

                <h4
                  onClick={() => onSelectRelease?.(release)}
                  className={cn(
                    "truncate text-sm font-black uppercase tracking-tight text-zinc-950 dark:text-white transition-colors",
                    onSelectRelease &&
                      (isRose
                        ? "cursor-pointer group-hover:text-rose-500"
                        : "cursor-pointer group-hover:text-violet-400")
                  )}
                >
                  {release.title}
                </h4>

                {(release.label || release.trackCount !== undefined) && (
                  <p className="truncate font-mono text-[11px] text-zinc-500">
                    {[
                      release.label,
                      release.trackCount !== undefined
                        ? `${release.trackCount} ${release.trackCount === 1 ? "track" : "tracks"}`
                        : null,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    );
  }
);

Discography.displayName = "Discography";
