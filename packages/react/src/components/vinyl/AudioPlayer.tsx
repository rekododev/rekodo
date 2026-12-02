import * as React from "react";
import { createPortal } from "react-dom";
import { Vinyl } from "./Vinyl";
import { Slider } from "../slider/Slider";
import { cn } from "../../theme/utils";

export interface AudioPlayerTrack {
  artist: string;
  bitrate?: string;
  cover?: string;
  duration?: number;
  format?: string;
  src?: string;
  title: string;
}

export type AudioPlayerVariant = "inline" | "square" | "compact" | "floating";

export type AudioPlayerRepeatMode = "off" | "all" | "one";

export type AudioPlayerSpawnPosition =
  | "bottom-center"
  | "bottom-left"
  | "bottom-right"
  | "top-right"
  | "center"
  | { x: number; y: number };

export interface AudioPlayerProps extends React.HTMLAttributes<HTMLDivElement> {
  currentTime?: number;
  defaultExpanded?: boolean;
  defaultRepeatMode?: AudioPlayerRepeatMode;
  defaultShuffle?: boolean;
  duration?: number;
  isPlaying?: boolean;
  onClose?: () => void;
  onNext?: () => void;
  onPlayChange?: (isPlaying: boolean) => void;
  onPrev?: () => void;
  onRepeatModeChange?: (mode: AudioPlayerRepeatMode) => void;
  onSeek?: (time: number) => void;
  onShuffleChange?: (shuffle: boolean) => void;
  repeatMode?: AudioPlayerRepeatMode;
  showTonearm?: boolean;
  shuffle?: boolean;
  spawnPosition?: AudioPlayerSpawnPosition;
  track: AudioPlayerTrack;
  variant?: AudioPlayerVariant;
}

function PlayIcon({ className }: { className?: string }) {
  return (
    <svg className={cn("h-4 w-4 fill-current ml-0.5", className)} viewBox="0 0 24 24">
      <polygon points="5 3 19 12 5 21 5 3" />
    </svg>
  );
}

function PauseIcon({ className }: { className?: string }) {
  return (
    <svg className={cn("h-4 w-4 fill-current", className)} viewBox="0 0 24 24">
      <rect x="6" y="4" width="4" height="16" rx="1" />
      <rect x="14" y="4" width="4" height="16" rx="1" />
    </svg>
  );
}

function SkipBackIcon({ className }: { className?: string }) {
  return (
    <svg
      className={cn("h-4 w-4 fill-none stroke-current", className)}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      viewBox="0 0 24 24"
    >
      <polygon points="19 20 9 12 19 4 19 20" />
      <line x1="5" x2="5" y1="19" y2="5" />
    </svg>
  );
}

function SkipForwardIcon({ className }: { className?: string }) {
  return (
    <svg
      className={cn("h-4 w-4 fill-none stroke-current", className)}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      viewBox="0 0 24 24"
    >
      <polygon points="5 4 15 12 5 20 5 4" />
      <line x1="19" x2="19" y1="5" y2="19" />
    </svg>
  );
}

function ShuffleIcon({ className }: { className?: string }) {
  return (
    <svg
      className={cn("h-3.5 w-3.5 fill-none stroke-current", className)}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      viewBox="0 0 24 24"
    >
      <path d="M2 18h1.4c1.3 0 2.5-.6 3.3-1.7l6.1-8.6c.8-1.1 2-1.7 3.3-1.7H22" />
      <path d="m18 2 4 4-4 4" />
      <path d="M2 6h1.4c1.3 0 2.5.6 3.3 1.7l6.1 8.6c.8 1.1 2 1.7 3.3 1.7H22" />
      <path d="m18 22 4-4-4-4" />
    </svg>
  );
}

function RepeatIcon({ mode, className }: { mode?: AudioPlayerRepeatMode; className?: string }) {
  if (mode === "one") {
    return (
      <svg
        className={cn("h-3.5 w-3.5 fill-none stroke-current", className)}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        viewBox="0 0 24 24"
      >
        <path d="m17 2 4 4-4 4" />
        <path d="M3 11v-1a4 4 0 0 1 4-4h14" />
        <path d="m7 22-4-4 4-4" />
        <path d="M21 13v1a4 4 0 0 1-4 4H3" />
        <path d="M11 10h1v4" />
      </svg>
    );
  }

  return (
    <svg
      className={cn("h-3.5 w-3.5 fill-none stroke-current", className)}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      viewBox="0 0 24 24"
    >
      <path d="m17 2 4 4-4 4" />
      <path d="M3 11v-1a4 4 0 0 1 4-4h14" />
      <path d="m7 22-4-4 4-4" />
      <path d="M21 13v1a4 4 0 0 1-4 4H3" />
    </svg>
  );
}

function MinimizeIcon({ className }: { className?: string }) {
  return (
    <svg
      className={cn("h-3.5 w-3.5 fill-none stroke-current", className)}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      viewBox="0 0 24 24"
    >
      <polyline points="4 14 10 14 10 20" />
      <polyline points="20 10 14 10 14 4" />
      <line x1="14" x2="21" y1="10" y2="3" />
      <line x1="3" x2="10" y1="21" y2="14" />
    </svg>
  );
}

function CloseIcon({ className }: { className?: string }) {
  return (
    <svg
      className={cn("h-3.5 w-3.5 fill-none stroke-current", className)}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      viewBox="0 0 24 24"
    >
      <line x1="18" x2="6" y1="6" y2="18" />
      <line x1="6" x2="18" y1="6" y2="18" />
    </svg>
  );
}

function GripIcon({ className }: { className?: string }) {
  return (
    <svg className={cn("h-3.5 w-3.5 fill-current", className)} viewBox="0 0 24 24">
      <circle cx="9" cy="6" r="1.5" />
      <circle cx="15" cy="6" r="1.5" />
      <circle cx="9" cy="12" r="1.5" />
      <circle cx="15" cy="12" r="1.5" />
      <circle cx="9" cy="18" r="1.5" />
      <circle cx="15" cy="18" r="1.5" />
    </svg>
  );
}

/* Matches Rekodo Card surface & header strip (solid neutral dark surface to isolate artwork colors) */
const CARD_SURFACE = cn(
  "group overflow-hidden border transition-all duration-300",
  "border-zinc-200 bg-white text-zinc-950 shadow-sm hover:border-violet-500/50",
  "dark:border-zinc-800 dark:bg-[#0c0c0e] dark:text-zinc-50 dark:shadow-xl dark:shadow-black/40 dark:hover:border-violet-500/50"
);

const CARD_HEADER_STRIP = cn(
  "flex h-10 shrink-0 items-center justify-between border-b px-4",
  "border-zinc-200 bg-zinc-100",
  "dark:border-zinc-800 dark:bg-[#121215]"
);

function computeSpawnCoords(
  spawnPosition: AudioPlayerSpawnPosition,
  width: number,
  height: number
) {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const pad = 24;

  if (typeof spawnPosition === "object") {
    return {
      x: Math.max(16, Math.min(spawnPosition.x, vw - width - 16)),
      y: Math.max(16, Math.min(spawnPosition.y, vh - height - 16)),
    };
  }

  switch (spawnPosition) {
    case "bottom-left":
      return { x: pad, y: Math.max(16, vh - height - pad) };
    case "bottom-right":
      return { x: Math.max(16, vw - width - pad), y: Math.max(16, vh - height - pad) };
    case "top-right":
      return { x: Math.max(16, vw - width - pad), y: 84 };
    case "center":
      return {
        x: Math.max(16, Math.round((vw - width) / 2)),
        y: Math.max(16, Math.round((vh - height) / 2)),
      };
    case "bottom-center":
    default:
      return {
        x: Math.max(16, Math.round((vw - width) / 2)),
        y: Math.max(16, vh - height - pad),
      };
  }
}

export function AudioPlayer({
  track,
  variant = "inline",
  defaultExpanded = true,
  showTonearm,
  spawnPosition = "bottom-center",
  isPlaying: controlledIsPlaying,
  currentTime: controlledCurrentTime,
  duration: controlledDuration,
  repeatMode: controlledRepeatMode,
  defaultRepeatMode = "off",
  onRepeatModeChange,
  shuffle: controlledShuffle,
  defaultShuffle = false,
  onShuffleChange,
  onPlayChange,
  onSeek,
  onClose,
  onNext,
  onPrev,
  className,
  ...props
}: AudioPlayerProps) {
  const resolvedShowTonearm =
    showTonearm ?? (variant === "inline" || variant === "floating");
  const [uncontrolledIsPlaying, setUncontrolledIsPlaying] = React.useState(false);
  const [uncontrolledCurrentTime, setUncontrolledCurrentTime] = React.useState(0);
  const [uncontrolledDuration, setUncontrolledDuration] = React.useState(
    track.duration || 180
  );
  const isPlaying = controlledIsPlaying ?? uncontrolledIsPlaying;
  const currentTime = controlledCurrentTime ?? uncontrolledCurrentTime;
  const duration = controlledDuration ?? uncontrolledDuration;
  const [isExpanded, setIsExpanded] = React.useState(defaultExpanded);

  React.useEffect(() => {
    if (track.duration && track.duration > 0) {
      setUncontrolledDuration(track.duration);
    }
  }, [track.duration]);

  // Repeat & Shuffle state (supports controlled or uncontrolled)
  const [uncontrolledRepeatMode, setUncontrolledRepeatMode] =
    React.useState<AudioPlayerRepeatMode>(defaultRepeatMode);
  const repeatMode = controlledRepeatMode ?? uncontrolledRepeatMode;

  const [uncontrolledShuffle, setUncontrolledShuffle] =
    React.useState<boolean>(defaultShuffle);
  const shuffle = controlledShuffle ?? uncontrolledShuffle;

  const toggleRepeatMode = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    const cycle: Record<AudioPlayerRepeatMode, AudioPlayerRepeatMode> = {
      off: "all",
      all: "one",
      one: "off",
    };
    const next = cycle[repeatMode];
    if (controlledRepeatMode === undefined) {
      setUncontrolledRepeatMode(next);
    }
    onRepeatModeChange?.(next);
  };

  const toggleShuffle = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    const next = !shuffle;
    if (controlledShuffle === undefined) {
      setUncontrolledShuffle(next);
    }
    onShuffleChange?.(next);
  };

  // Floating drag state
  const [mounted, setMounted] = React.useState(false);
  const [position, setPosition] = React.useState({ x: 24, y: 24 });
  const [isDragging, setIsDragging] = React.useState(false);
  const hasDraggedRef = React.useRef(false);
  const dragOffsetRef = React.useRef({ x: 0, y: 0 });
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const audioRef = React.useRef<HTMLAudioElement | null>(null);

  // Initialize floating position using spawnPosition (defaults to bottom-center)
  React.useEffect(() => {
    if (variant !== "floating") return;
    setMounted(true);
    const width = defaultExpanded ? Math.min(window.innerWidth - 32, 604) : 112;
    const height = defaultExpanded ? 164 : 112;
    setPosition(computeSpawnCoords(spawnPosition, width, height));
  }, [variant, defaultExpanded, spawnPosition]);

  // Keep floating widget within viewport when expanding/collapsing or resizing
  React.useEffect(() => {
    if (variant !== "floating" || !mounted) return;
    const clampPosition = () => {
      const targetW = isExpanded ? Math.min(window.innerWidth - 32, 604) : 112;
      const targetH = isExpanded ? 164 : 112;
      setPosition((prev) => ({
        x: Math.max(16, Math.min(prev.x, window.innerWidth - targetW - 16)),
        y: Math.max(16, Math.min(prev.y, window.innerHeight - targetH - 16)),
      }));
    };
    const id = requestAnimationFrame(clampPosition);
    window.addEventListener("resize", clampPosition);
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener("resize", clampPosition);
    };
  }, [isExpanded, variant, mounted]);

  // Drag listeners
  React.useEffect(() => {
    if (!isDragging) return;

    const handleMouseMove = (e: MouseEvent) => {
      hasDraggedRef.current = true;
      const w = isExpanded ? Math.min(window.innerWidth - 32, 604) : 112;
      const h = isExpanded ? 164 : 112;
      const nextX = Math.max(
        16,
        Math.min(e.clientX - dragOffsetRef.current.x, window.innerWidth - w - 16)
      );
      const nextY = Math.max(
        16,
        Math.min(e.clientY - dragOffsetRef.current.y, window.innerHeight - h - 16)
      );
      setPosition({ x: nextX, y: nextY });
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isDragging, isExpanded]);

  const handleMouseDown = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest("button, input, [data-no-drag]")) return;
    hasDraggedRef.current = false;
    dragOffsetRef.current = {
      x: e.clientX - position.x,
      y: e.clientY - position.y,
    };
    setIsDragging(true);
  };

  const handleTrackEnded = () => {
    if (repeatMode === "one") {
      if (controlledCurrentTime === undefined) setUncontrolledCurrentTime(0);
      if (audioRef.current) {
        audioRef.current.currentTime = 0;
        audioRef.current.play().catch(() => {});
      }
      if (controlledIsPlaying === undefined) setUncontrolledIsPlaying(true);
    } else if (repeatMode === "all") {
      if (onNext) {
        onNext();
      } else {
        if (controlledCurrentTime === undefined) setUncontrolledCurrentTime(0);
        if (audioRef.current) {
          audioRef.current.currentTime = 0;
          audioRef.current.play().catch(() => {});
        }
        if (controlledIsPlaying === undefined) setUncontrolledIsPlaying(true);
      }
    } else {
      if (onNext) {
        onNext();
      } else {
        if (controlledIsPlaying === undefined) setUncontrolledIsPlaying(false);
        if (controlledCurrentTime === undefined) setUncontrolledCurrentTime(0);
      }
    }
  };

  // Demo timer when no audio src and not externally controlled
  React.useEffect(() => {
    if (!isPlaying || track.src || controlledCurrentTime !== undefined) return;
    const timer = setInterval(() => {
      setUncontrolledCurrentTime((prev) => {
        if (prev >= duration) {
          handleTrackEnded();
          return 0;
        }
        return prev + 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [isPlaying, duration, track.src, controlledCurrentTime, repeatMode, onNext]);

  const togglePlay = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    const next = !isPlaying;
    if (controlledIsPlaying === undefined) {
      setUncontrolledIsPlaying(next);
    }
    onPlayChange?.(next);

    if (audioRef.current && track.src) {
      if (next) {
        audioRef.current.play().catch(() => {});
      } else {
        audioRef.current.pause();
      }
    }
  };

  const formatTime = (time: number) => {
    if (isNaN(time)) return "0:00";
    const m = Math.floor(time / 60);
    const s = Math.floor(time % 60);
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  };

  const handleSeek = (newTime: number) => {
    if (controlledCurrentTime === undefined) {
      setUncontrolledCurrentTime(newTime);
    }
    if (audioRef.current) {
      audioRef.current.currentTime = newTime;
    }
    onSeek?.(newTime);
  };

  const audioElement = track.src ? (
    <audio
      ref={audioRef}
      src={track.src}
      onTimeUpdate={() => {
        if (audioRef.current) {
          if (controlledCurrentTime === undefined) {
            setUncontrolledCurrentTime(audioRef.current.currentTime);
          }
          if (controlledDuration === undefined) {
            setUncontrolledDuration(audioRef.current.duration || duration);
          }
        }
      }}
      onEnded={handleTrackEnded}
    />
  ) : null;

  /* --- Shared UI Pieces (Feature Parity Across All Layouts) --- */

  const renderStatusStrip = (opts?: {
    draggable?: boolean;
    showWindowActions?: boolean;
  }) => (
    <div
      onMouseDown={opts?.draggable ? handleMouseDown : undefined}
      className={cn(
        CARD_HEADER_STRIP,
        opts?.draggable && "cursor-grab active:cursor-grabbing"
      )}
    >
      <div className="flex items-center gap-2 min-w-0 pointer-events-none">
        {opts?.draggable && (
          <GripIcon className="text-zinc-400 dark:text-zinc-500 shrink-0" />
        )}
        <span
          className={cn(
            "h-1.5 w-1.5 rounded-full shrink-0",
            isPlaying
              ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.7)] animate-pulse"
              : "bg-zinc-400 dark:bg-zinc-600"
          )}
        />
        <span className="font-mono text-xs font-semibold uppercase tracking-wider text-zinc-600 dark:text-zinc-400 group-hover:text-violet-500 dark:group-hover:text-violet-400 transition-colors truncate">
          {isPlaying ? "Side A • 33 RPM" : "Deck Standby"}
        </span>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        {track.format && (
          <span className="rounded-md border border-violet-500/30 bg-violet-500/10 dark:bg-violet-500/15 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-violet-600 dark:text-violet-300">
            {track.format}
          </span>
        )}
        {track.bitrate && (
          <span className="hidden sm:inline-block rounded-md border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900 px-2 py-0.5 font-mono text-[10px] uppercase text-zinc-600 dark:text-zinc-400">
            {track.bitrate}
          </span>
        )}
        {opts?.showWindowActions && (
          <>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsExpanded(false);
              }}
              title="Minimize to vinyl disc"
              className="rounded-md p-1 text-zinc-500 hover:bg-zinc-200/70 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-white transition-colors cursor-pointer"
            >
              <MinimizeIcon />
            </button>
            {onClose && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onClose();
                }}
                title="Close player"
                className="rounded-md p-1 text-zinc-500 hover:bg-rose-500/15 hover:text-rose-500 transition-colors cursor-pointer"
              >
                <CloseIcon />
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );

  const renderTransport = (buttonSize: "sm" | "md" = "md", showModes = true) => (
    <div className="flex items-center gap-1.5 sm:gap-2">
      {showModes && (
        <button
          type="button"
          onClick={toggleShuffle}
          aria-label={shuffle ? "Disable shuffle" : "Enable shuffle"}
          title={shuffle ? "Shuffle: On" : "Shuffle: Off"}
          className={cn(
            "rounded-lg p-1.5 transition-colors cursor-pointer",
            shuffle
              ? "text-violet-600 dark:text-violet-400 bg-violet-500/10"
              : "text-zinc-400 dark:text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-950 dark:hover:text-white"
          )}
        >
          <ShuffleIcon className={buttonSize === "sm" ? "h-3.5 w-3.5" : "h-4 w-4"} />
        </button>
      )}
      <button
        type="button"
        onClick={onPrev}
        aria-label="Previous track"
        className="rounded-lg p-1.5 text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-950 dark:hover:text-white transition-colors cursor-pointer"
      >
        <SkipBackIcon className={buttonSize === "sm" ? "h-3.5 w-3.5" : "h-4 w-4"} />
      </button>
      <button
        type="button"
        onClick={togglePlay}
        aria-label={isPlaying ? "Pause" : "Play"}
        className={cn(
          "flex items-center justify-center rounded-full bg-violet-600 hover:bg-violet-500 text-white shadow-lg shadow-violet-600/30 transition-all active:scale-95 cursor-pointer",
          buttonSize === "sm" ? "h-9 w-9" : "h-10 w-10"
        )}
      >
        {isPlaying ? (
          <PauseIcon className={buttonSize === "sm" ? "h-3.5 w-3.5" : "h-4 w-4"} />
        ) : (
          <PlayIcon className={buttonSize === "sm" ? "h-3.5 w-3.5" : "h-4 w-4"} />
        )}
      </button>
      <button
        type="button"
        onClick={onNext}
        aria-label="Next track"
        className="rounded-lg p-1.5 text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-950 dark:hover:text-white transition-colors cursor-pointer"
      >
        <SkipForwardIcon className={buttonSize === "sm" ? "h-3.5 w-3.5" : "h-4 w-4"} />
      </button>
      {showModes && (
        <button
          type="button"
          onClick={toggleRepeatMode}
          aria-label={
            repeatMode === "one"
              ? "Repeat: Track (click to turn off)"
              : repeatMode === "all"
              ? "Repeat: All (click to repeat one)"
              : "Repeat: Off (click to repeat all)"
          }
          title={
            repeatMode === "one"
              ? "Repeat: Track"
              : repeatMode === "all"
              ? "Repeat: All"
              : "Repeat: Off"
          }
          className={cn(
            "rounded-lg p-1.5 transition-colors cursor-pointer",
            repeatMode !== "off"
              ? "text-violet-600 dark:text-violet-400 bg-violet-500/10"
              : "text-zinc-400 dark:text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-950 dark:hover:text-white"
          )}
        >
          <RepeatIcon mode={repeatMode} className={buttonSize === "sm" ? "h-3.5 w-3.5" : "h-4 w-4"} />
        </button>
      )}
    </div>
  );

  const renderScrubber = () => (
    <div className="flex w-full items-center gap-2.5 font-mono text-[10px] text-zinc-500 dark:text-zinc-400">
      <span className="w-7 text-right shrink-0">{formatTime(currentTime)}</span>
      <div data-no-drag className="flex-1">
        <Slider
          size="sm"
          min={0}
          max={duration || 100}
          step={0.1}
          value={currentTime}
          onValueChange={handleSeek}
          aria-label="Track progress"
          aria-valuetext={`${formatTime(currentTime)} of ${formatTime(duration)}`}
          className="w-full"
        />
      </div>
      <span className="w-7 shrink-0">{formatTime(duration)}</span>
    </div>
  );

  /* Shared horizontal deck body used by both `inline` and expanded `floating` */
  const renderHorizontalDeckBody = () => (
    <div className="relative z-10 flex flex-col sm:flex-row items-center gap-5 p-5">
      <div className="shrink-0">
        <Vinyl
          cover={track.cover}
          isSpinning={isPlaying}
          size="sm"
          showTonearm={resolvedShowTonearm}
        />
      </div>

      <div className="flex-1 min-w-0 w-full space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <h3 className="truncate text-base font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
              {track.title}
            </h3>
            <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">
              {track.artist}
            </p>
          </div>

          <div className="flex items-center gap-3">
            {renderTransport("sm")}
          </div>
        </div>

        {renderScrubber()}
      </div>
    </div>
  );

  // --- FLOATING VARIANT (Draggable Sleeve Slide — GPU-accelerated, zero text reflow) ---
  if (variant === "floating") {
    if (!mounted || typeof document === "undefined") return null;

    return createPortal(
      <div
        ref={containerRef}
        style={{
          left: position.x,
          top: position.y,
        }}
        className={cn(
          "fixed z-50 select-none flex items-center pointer-events-none",
          !isDragging &&
            "transition-[left,top] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
          isDragging && "transition-none",
          className
        )}
        {...props}
      >
        {audioElement}

        {/* Left Anchor: Persistent Vinyl Puck (always z-20, bigger when collapsed) */}
        <div
          onMouseDown={handleMouseDown}
          onClick={() => {
            if (!hasDraggedRef.current) setIsExpanded((prev) => !prev);
          }}
          title={
            isExpanded
              ? "Click to collapse into vinyl or drag to move"
              : "Click to expand player or drag to move"
          }
          className={cn(
            "group/vinyl relative z-20 flex h-28 w-28 shrink-0 items-center justify-center rounded-full pointer-events-auto cursor-grab active:cursor-grabbing",
            "transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
            isExpanded ? "scale-[0.94] hover:scale-100" : "scale-100 hover:scale-105"
          )}
        >
          {/* Subtle Ring Highlight (behind Vinyl so tonearm always renders on top) */}
          <div
            className={cn(
              "pointer-events-none absolute inset-0 z-0 rounded-full transition-all duration-300",
              isExpanded
                ? "ring-2 ring-zinc-200/80 dark:ring-zinc-800/90 shadow-lg shadow-black/25"
                : "ring-1 ring-violet-500/40 group-hover/vinyl:ring-2 group-hover/vinyl:ring-violet-500/80 shadow-xl shadow-black/35"
            )}
          />

          <div className="relative z-10 scale-[1.16]">
            <Vinyl
              cover={track.cover}
              isSpinning={isPlaying}
              size="sm"
              showTonearm={isExpanded && resolvedShowTonearm}
              className="!pr-0"
            />
          </div>

          {/* Quick Close Pill on Hover when collapsed */}
          {!isExpanded && onClose && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onClose();
              }}
              aria-label="Close player"
              className="absolute -top-1 -right-1 z-30 flex h-6 w-6 items-center justify-center rounded-full border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-500 hover:text-rose-500 opacity-0 group-hover/vinyl:opacity-100 transition-opacity shadow-md cursor-pointer"
            >
              <CloseIcon className="h-3 w-3" />
            </button>
          )}
        </div>

        {/* Right Sliding Sleeve Card — Emerges smoothly from behind the vinyl with zero reflow */}
        <div
          aria-hidden={!isExpanded}
          className={cn(
            "relative z-10 -ml-12 w-[min(calc(100vw-96px),540px)] rounded-xl flex flex-col origin-left",
            CARD_SURFACE,
            "transition-[transform,opacity,clip-path] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
            isExpanded
              ? "translate-x-0 scale-100 opacity-100 [clip-path:inset(0_0_0_0_round_12px)] pointer-events-auto"
              : "-translate-x-10 scale-[0.95] opacity-0 [clip-path:inset(0_100%_0_0_round_12px)] pointer-events-none"
          )}
        >
          {/* Header Drag Strip (extra left padding to clear overhanging vinyl + tonearm) */}
          <div
            onMouseDown={handleMouseDown}
            className={cn(
              CARD_HEADER_STRIP,
              resolvedShowTonearm ? "pl-20" : "pl-16",
              "cursor-grab active:cursor-grabbing"
            )}
          >
            <div className="flex items-center gap-2 min-w-0 pointer-events-none">
              <GripIcon className="text-zinc-400 dark:text-zinc-500 shrink-0" />
              <span
                className={cn(
                  "h-1.5 w-1.5 rounded-full shrink-0",
                  isPlaying
                    ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.7)] animate-pulse"
                    : "bg-zinc-400 dark:bg-zinc-600"
                )}
              />
              <span className="font-mono text-xs font-semibold uppercase tracking-wider text-zinc-600 dark:text-zinc-400 group-hover:text-violet-500 dark:group-hover:text-violet-400 transition-colors truncate">
                {isPlaying ? "Side A • 33 RPM" : "Deck Standby"}
              </span>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {track.format && (
                <span className="rounded-md border border-violet-500/30 bg-violet-500/10 dark:bg-violet-500/15 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-violet-600 dark:text-violet-300">
                  {track.format}
                </span>
              )}
              {track.bitrate && (
                <span className="hidden sm:inline-block rounded-md border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900 px-2 py-0.5 font-mono text-[10px] uppercase text-zinc-600 dark:text-zinc-400">
                  {track.bitrate}
                </span>
              )}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsExpanded(false);
                }}
                title="Minimize to vinyl disc"
                className="rounded-md p-1 text-zinc-500 hover:bg-zinc-200/70 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-white transition-colors cursor-pointer"
              >
                <MinimizeIcon />
              </button>
              {onClose && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onClose();
                  }}
                  title="Close player"
                  className="rounded-md p-1 text-zinc-500 hover:bg-rose-500/15 hover:text-rose-500 transition-colors cursor-pointer"
                >
                  <CloseIcon />
                </button>
              )}
            </div>
          </div>

          {/* Deck Controls Body (fixed layout, never reflows during slide) */}
          <div
            className={cn(
              "flex flex-col gap-3 py-4 pr-5",
              resolvedShowTonearm ? "pl-20" : "pl-16"
            )}
          >
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h3 className="truncate text-base font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
                  {track.title}
                </h3>
                <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">
                  {track.artist}
                </p>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                {renderTransport("sm")}
              </div>
            </div>

            {renderScrubber()}
          </div>
        </div>
      </div>,
      document.body
    );
  }

  // --- SQUARE VARIANT (Indie Record-Sleeve / Turntable Card) ---
  if (variant === "square") {
    return (
      <div
        className={cn(
          "relative w-full max-w-[340px] rounded-xl flex flex-col",
          CARD_SURFACE,
          className
        )}
        {...props}
      >
        {audioElement}
        {renderStatusStrip()}

        {/* Turntable Platter Stage */}
        <div className="relative z-10 flex items-center justify-center px-6 pt-7 pb-5">
          <Vinyl
            cover={track.cover}
            isSpinning={isPlaying}
            size="md"
            showTonearm={resolvedShowTonearm}
          />
        </div>

        {/* Track Info + Controls */}
        <div className="relative z-10 flex flex-col gap-4 px-5 pb-5">
          <div className="text-center">
            <h3 className="truncate text-base font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
              {track.title}
            </h3>
            <p className="mt-0.5 truncate text-xs text-zinc-500 dark:text-zinc-400">
              {track.artist}
            </p>
          </div>

          {renderScrubber()}

          <div className="flex items-center justify-center pt-1">
            {renderTransport("md")}
          </div>
        </div>
      </div>
    );
  }

  // --- COMPACT VARIANT (Slim Utility Strip) ---
  if (variant === "compact") {
    return (
      <div
        className={cn("relative w-full rounded-xl flex flex-col", CARD_SURFACE, className)}
        {...props}
      >
        {audioElement}

        <div className="relative z-10 flex flex-wrap sm:flex-nowrap items-center gap-4 px-4 py-3">
          {/* Compact Vinyl Component */}
          <Vinyl
            cover={track.cover}
            isSpinning={isPlaying}
            size="xs"
            showTonearm={resolvedShowTonearm}
          />

          {/* Track + Inline Scrubber */}
          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="flex items-center gap-2">
              <h3 className="truncate text-sm font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
                {track.title}
              </h3>
              <span className="hidden sm:inline text-zinc-400 dark:text-zinc-600">·</span>
              <p className="hidden sm:block truncate text-xs text-zinc-500 dark:text-zinc-400">
                {track.artist}
              </p>
              {track.format && (
                <span className="ml-auto shrink-0 rounded-md border border-violet-500/30 bg-violet-500/10 dark:bg-violet-500/15 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-violet-600 dark:text-violet-300">
                  {track.format}
                </span>
              )}
            </div>
            {renderScrubber()}
          </div>

          {/* Transport */}
          <div className="flex items-center gap-3 shrink-0">
            {renderTransport("sm", false)}
          </div>
        </div>
      </div>
    );
  }

  // --- INLINE VARIANT (Default Hi-Fi Deck) ---
  return (
    <div
      className={cn("relative w-full rounded-xl flex flex-col", CARD_SURFACE, className)}
      {...props}
    >
      {audioElement}
      {renderStatusStrip()}
      {renderHorizontalDeckBody()}
    </div>
  );
}
