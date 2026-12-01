import * as React from "react";
import { cn } from "../../theme/utils";

export type AlbumArtVariant = "sleeve" | "jewel" | "poster";
export type AlbumArtSize = "sm" | "md" | "lg" | "full";

const SIZE_CLASSES: Record<AlbumArtSize, string> = {
  sm: "w-28 h-28",
  md: "w-44 h-44",
  lg: "w-60 h-60",
  full: "w-full aspect-square",
};

export interface AlbumArtProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Cover artwork image URL. */
  src?: string | null;
  /** Accessible alt text. */
  alt?: string;
  /** Optional fallback title displayed when no image is provided. */
  title?: string;
  /** Optional artist or subtitle for fallback display. */
  subtitle?: string;
  /** Optional catalog number tag (e.g. "SMK-014"). */
  catalogNumber?: string;
  /** Optional physical format tag (e.g. "LP", "7\"", "CD", "TAPE"). */
  format?: string;
  /** Physical packaging style: 12" vinyl sleeve, CD jewel case, or sharp poster cover. */
  variant?: AlbumArtVariant;
  /** Dimensions of the cover art. */
  size?: AlbumArtSize;
  /** Highlights active playback and slides the vinyl disc out on sleeve variant. */
  isPlaying?: boolean;
  /** Shows a subtle peeking vinyl disc behind the right edge on hover/play (sleeve variant). */
  vinylPeek?: boolean;
  /** Optional click handler that renders a hover play/pause control overlay. */
  onPlayClick?: () => void;
}

export const AlbumArt = React.forwardRef<HTMLDivElement, AlbumArtProps>(
  (
    {
      className,
      src,
      alt,
      title,
      subtitle,
      catalogNumber,
      format,
      variant = "sleeve",
      size = "md",
      isPlaying = false,
      vinylPeek = true,
      onPlayClick,
      ...props
    },
    ref
  ) => {
    const [imgError, setImgError] = React.useState(false);

    React.useEffect(() => {
      setImgError(false);
    }, [src]);

    const showImage = Boolean(src) && !imgError;
    const isSleeve = variant === "sleeve";
    const isJewel = variant === "jewel";

    return (
      <div
        ref={ref}
        className={cn(
          "group relative inline-block select-none",
          SIZE_CLASSES[size],
          isSleeve && vinylPeek && "mr-6",
          className
        )}
        {...props}
      >
        {/* Peeking vinyl disc for sleeve variant */}
        {isSleeve && vinylPeek && (
          <div
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute inset-y-[5%] right-0 aspect-square rounded-full bg-zinc-950 border border-zinc-800 shadow-lg transition-transform duration-500 ease-out",
              isPlaying
                ? "translate-x-[36%]"
                : "translate-x-[14%] group-hover:translate-x-[32%]"
            )}
            style={{
              backgroundImage:
                "repeating-radial-gradient(circle at center, rgba(255,255,255,0.06) 0px, rgba(255,255,255,0.06) 1px, transparent 1px, transparent 4px)",
            }}
          >
            {/* Center vinyl label */}
            <div className="absolute inset-[34%] rounded-full bg-rose-600/90 border border-black/40 flex items-center justify-center">
              <span className="h-1.5 w-1.5 rounded-full bg-zinc-950" />
            </div>
          </div>
        )}

        {/* Main Cover Surface */}
        <div
          className={cn(
            "relative z-10 h-full w-full overflow-hidden border bg-zinc-900 transition-all duration-300",
            isJewel
              ? "rounded-[3px] border-zinc-300 dark:border-zinc-700/90 shadow-lg"
              : "rounded-none border-zinc-200 dark:border-zinc-800 shadow-md"
          )}
        >
          {/* CD Jewel Case Left Ribbed Spine */}
          {isJewel && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 z-20 w-[10%] border-r border-white/15 bg-black/55 backdrop-blur-[1px]"
              style={{
                backgroundImage:
                  "repeating-linear-gradient(0deg, rgba(255,255,255,0.12) 0px, rgba(255,255,255,0.12) 2px, transparent 2px, transparent 5px)",
              }}
            />
          )}

          {showImage ? (
            <img
              src={src!}
              alt={alt ?? title ?? "Album artwork"}
              onError={() => setImgError(true)}
              draggable={false}
              className={cn(
                "h-full w-full object-cover transition-transform duration-500",
                onPlayClick && "group-hover:scale-105"
              )}
            />
          ) : (
            /* Tactile fallback cover */
            <div className="relative flex h-full w-full flex-col justify-between bg-zinc-950 p-4 text-white">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-25"
                style={{
                  backgroundImage:
                    "radial-gradient(circle at 80% 20%, rgba(225,29,72,0.55), transparent 55%), radial-gradient(circle at 20% 85%, rgba(139,92,246,0.45), transparent 55%)",
                }}
              />
              <div className="relative z-10 flex items-center justify-between font-mono text-[9px] uppercase tracking-widest text-zinc-400">
                <span>{catalogNumber ?? "SMK-001"}</span>
                <span>{format ?? "LP"}</span>
              </div>
              <div className="relative z-10 space-y-0.5">
                {title && (
                  <p className="line-clamp-2 text-sm font-black italic uppercase leading-tight tracking-tight text-white">
                    {title}
                  </p>
                )}
                {subtitle && (
                  <p className="truncate font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                    {subtitle}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Subtle cardboard/plastic sheen */}
          <div
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute inset-0 z-10",
              isJewel
                ? "bg-gradient-to-br from-white/15 via-transparent to-black/25"
                : "bg-gradient-to-tr from-black/20 via-transparent to-white/5"
            )}
          />

          {/* Top badges when showing real image */}
          {showImage && (catalogNumber || format) && (
            <div className="pointer-events-none absolute top-2 right-2 z-20 flex items-center gap-1">
              {format && (
                <span className="bg-black/75 backdrop-blur-sm border border-white/15 px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider text-white">
                  {format}
                </span>
              )}
              {catalogNumber && (
                <span className="bg-black/75 backdrop-blur-sm border border-white/15 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wider text-zinc-300">
                  {catalogNumber}
                </span>
              )}
            </div>
          )}

          {/* Interactive Play/Pause Overlay */}
          {onPlayClick && (
            <button
              type="button"
              onClick={onPlayClick}
              aria-label={isPlaying ? "Pause" : "Play"}
              className={cn(
                "absolute inset-0 z-30 flex items-center justify-center bg-black/35 transition-opacity duration-200 cursor-pointer",
                isPlaying
                  ? "opacity-100"
                  : "opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
              )}
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-black shadow-lg transition-transform duration-200 hover:scale-105 active:scale-95">
                {isPlaying ? (
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
                    <rect x="6" y="4" width="4" height="16" />
                    <rect x="14" y="4" width="4" height="16" />
                  </svg>
                ) : (
                  <svg className="h-4 w-4 translate-x-0.5" viewBox="0 0 24 24" fill="currentColor">
                    <polygon points="6 4 20 12 6 20 6 4" />
                  </svg>
                )}
              </span>
            </button>
          )}
        </div>
      </div>
    );
  }
);

AlbumArt.displayName = "AlbumArt";
