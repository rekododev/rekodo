import * as React from "react";
import { cn } from "../../theme/utils";

export type VideoPlayerVariant = "flat" | "cinema" | "crt";
export type VideoPlayerAccent = "violet" | "amber" | "rose";

const ACCENT_BG: Record<VideoPlayerAccent, string> = {
  violet: "bg-violet-500",
  amber: "bg-amber-400",
  rose: "bg-rose-500",
};

const ACCENT_TEXT: Record<VideoPlayerAccent, string> = {
  violet: "text-violet-400",
  amber: "text-amber-400",
  rose: "text-rose-400",
};

const PLAYBACK_RATES = [0.5, 0.75, 1, 1.25, 1.5, 2] as const;

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "00:00";
  const clamped = Math.floor(seconds);
  const h = Math.floor(clamped / 3600);
  const m = Math.floor((clamped % 3600) / 60);
  const s = clamped % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return h > 0 ? `${pad(h)}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}

function PlayIcon({ className }: { className?: string }) {
  return (
    <svg className={cn("h-4 w-4 fill-current", className)} viewBox="0 0 24 24">
      <polygon points="6 4 20 12 6 20 6 4" />
    </svg>
  );
}

function PauseIcon({ className }: { className?: string }) {
  return (
    <svg className={cn("h-4 w-4 fill-current", className)} viewBox="0 0 24 24">
      <rect x="6" y="4" width="3.5" height="16" rx="0.5" />
      <rect x="14.5" y="4" width="3.5" height="16" rx="0.5" />
    </svg>
  );
}

function VolumeIcon({ muted, className }: { muted: boolean; className?: string }) {
  return muted ? (
    <svg
      className={cn("h-4 w-4", className)}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
      <line x1="22" y1="9" x2="16" y2="15" />
      <line x1="16" y1="9" x2="22" y2="15" />
    </svg>
  ) : (
    <svg
      className={cn("h-4 w-4", className)}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
      <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
    </svg>
  );
}

function MenuIcon({ className }: { className?: string }) {
  return (
    <svg
      className={cn("h-4 w-4", className)}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="1" fill="currentColor" />
      <circle cx="19" cy="12" r="1" fill="currentColor" />
      <circle cx="5" cy="12" r="1" fill="currentColor" />
    </svg>
  );
}

function FullscreenIcon({ active, className }: { active: boolean; className?: string }) {
  return active ? (
    <svg
      className={cn("h-4 w-4", className)}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M8 3v3a2 2 0 0 1-2 2H3" />
      <path d="M21 8h-3a2 2 0 0 1-2-2V3" />
      <path d="M3 16h3a2 2 0 0 1 2 2v3" />
      <path d="M16 21v-3a2 2 0 0 1 2-2h3" />
    </svg>
  ) : (
    <svg
      className={cn("h-4 w-4", className)}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 8V5a2 2 0 0 1 2-2h3" />
      <path d="M16 3h3a2 2 0 0 1 2 2v3" />
      <path d="M21 16v3a2 2 0 0 1-2 2h-3" />
      <path d="M8 21H5a2 2 0 0 1-2-2v-3" />
    </svg>
  );
}

export interface VideoPlayerProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "onVolumeChange"> {
  /** Video source URL (optional when supplying custom media via `children`). */
  src?: string;
  /** Poster image URL displayed before playback. */
  poster?: string;
  /** Optional title displayed subtly in the top bar. */
  title?: string;
  /** Optional mono metadata tag (e.g. "1080P · 24FPS"). */
  meta?: string;
  /** Visual preset: `"flat"` (minimalist docked bar), `"cinema"` (edge-to-edge auto-fade), or `"crt"` (subtle scanlines). */
  variant?: VideoPlayerVariant;
  /** Single restrained accent color. Default: `"violet"`. */
  accent?: VideoPlayerAccent;
  /** Controlled playback state. Omit to let VideoPlayer manage `<video>` state internally. */
  isPlaying?: boolean;
  /** Controlled current playback time in seconds. */
  currentTime?: number;
  /** Controlled total media duration in seconds. */
  duration?: number;
  /** Controlled buffered end time in seconds. */
  buffered?: number;
  /** Controlled volume (0..1). */
  volume?: number;
  /** Controlled muted state. */
  muted?: boolean;
  /** Controlled playback speed multiplier (e.g. 1, 1.5). */
  playbackRate?: number;
  /** Controlled loop flag. */
  loop?: boolean;
  /** Controlled fullscreen state. */
  isFullscreen?: boolean;
  /** Optional selectable quality labels displayed in the settings menu. */
  qualities?: string[];
  /** Currently active quality label. */
  quality?: string;
  /** Callback invoked when Play/Pause is clicked. */
  onPlayPause?: () => void;
  /** Callback invoked when seeking to a new time in seconds. */
  onSeek?: (seconds: number) => void;
  /** Callback invoked when volume changes (0..1). */
  onVolumeChange?: (volume: number) => void;
  /** Callback invoked when mute button is clicked. */
  onMuteToggle?: () => void;
  /** Callback invoked when playback speed changes from the settings menu. */
  onPlaybackRateChange?: (rate: number) => void;
  /** Callback invoked when loop is toggled from the settings menu. */
  onLoopChange?: (loop: boolean) => void;
  /** Callback invoked when Picture-in-Picture is clicked in the settings menu. */
  onPipToggle?: () => void;
  /** Callback invoked when a quality option is selected in the settings menu. */
  onQualityChange?: (quality: string) => void;
  /** Callback invoked when fullscreen button is clicked. */
  onFullscreenToggle?: () => void;
  /** Optional ref forwarded to the internal `<video>` element. */
  videoRef?: React.Ref<HTMLVideoElement>;
}

/**
 * Ultra-minimalist, modern Video Player with restrained Rekodo tactile details:
 * monochrome dark surface, hairline scrub bar, Geist Mono timecode, and a compact settings menu.
 * Works standalone with an HTML5 `src` or fully controlled via `@rekodo/player`.
 */
export const VideoPlayer = React.forwardRef<HTMLDivElement, VideoPlayerProps>(
  (
    {
      src,
      poster,
      title,
      meta,
      variant = "flat",
      accent = "violet",
      isPlaying: controlledPlaying,
      currentTime: controlledCurrentTime,
      duration: controlledDuration,
      buffered: controlledBuffered,
      volume: controlledVolume,
      muted: controlledMuted,
      playbackRate: controlledPlaybackRate,
      loop: controlledLoop,
      isFullscreen: controlledFullscreen,
      qualities,
      quality,
      onPlayPause,
      onSeek,
      onVolumeChange,
      onMuteToggle,
      onPlaybackRateChange,
      onLoopChange,
      onPipToggle,
      onQualityChange,
      onFullscreenToggle,
      videoRef: externalVideoRef,
      children,
      className,
      ...props
    },
    ref
  ) => {
    const containerRef = React.useRef<HTMLDivElement | null>(null);
    const internalVideoRef = React.useRef<HTMLVideoElement | null>(null);

    const [uncontrolledPlaying, setUncontrolledPlaying] = React.useState(false);
    const [uncontrolledTime, setUncontrolledTime] = React.useState(0);
    const [uncontrolledDuration, setUncontrolledDuration] = React.useState(0);
    const [uncontrolledBuffered, setUncontrolledBuffered] = React.useState(0);
    const [uncontrolledVolume, setUncontrolledVolume] = React.useState(0.85);
    const [uncontrolledMuted, setUncontrolledMuted] = React.useState(false);
    const [uncontrolledRate, setUncontrolledRate] = React.useState(1);
    const [uncontrolledLoop, setUncontrolledLoop] = React.useState(false);
    const [uncontrolledFullscreen, setUncontrolledFullscreen] = React.useState(false);
    const [menuOpen, setMenuOpen] = React.useState(false);

    const isControlled = controlledPlaying !== undefined;
    const playing = isControlled ? controlledPlaying : uncontrolledPlaying;
    const currentTime = controlledCurrentTime ?? uncontrolledTime;
    const duration = controlledDuration ?? uncontrolledDuration;
    const buffered = controlledBuffered ?? uncontrolledBuffered;
    const volume = controlledVolume ?? uncontrolledVolume;
    const muted = controlledMuted ?? uncontrolledMuted;
    const playbackRate = controlledPlaybackRate ?? uncontrolledRate;
    const loop = controlledLoop ?? uncontrolledLoop;
    const isFullscreen = controlledFullscreen ?? uncontrolledFullscreen;

    const mergedContainerRef = React.useCallback(
      (node: HTMLDivElement | null) => {
        containerRef.current = node;
        if (typeof ref === "function") ref(node);
        else if (ref) ref.current = node;
      },
      [ref]
    );

    const mergedVideoRef = React.useCallback(
      (node: HTMLVideoElement | null) => {
        internalVideoRef.current = node;
        if (typeof externalVideoRef === "function") externalVideoRef(node);
        else if (externalVideoRef && "current" in externalVideoRef) {
          (externalVideoRef as React.MutableRefObject<HTMLVideoElement | null>).current = node;
        }
      },
      [externalVideoRef]
    );

    React.useEffect(() => {
      if (controlledFullscreen !== undefined || typeof document === "undefined") return;
      const onFsChange = () => {
        setUncontrolledFullscreen(document.fullscreenElement === containerRef.current);
      };
      document.addEventListener("fullscreenchange", onFsChange);
      return () => document.removeEventListener("fullscreenchange", onFsChange);
    }, [controlledFullscreen]);

    const handlePlayPause = () => {
      if (onPlayPause) {
        onPlayPause();
        return;
      }
      const el = internalVideoRef.current;
      if (!el) return;
      if (el.paused || el.ended) {
        void el.play().catch(() => undefined);
      } else {
        el.pause();
      }
    };

    const handleSeek = (seconds: number) => {
      const clamped = duration > 0 ? Math.max(0, Math.min(duration, seconds)) : Math.max(0, seconds);
      if (onSeek) {
        onSeek(clamped);
        return;
      }
      const el = internalVideoRef.current;
      if (el) el.currentTime = clamped;
      setUncontrolledTime(clamped);
    };

    const handleVolumeChange = (nextVol: number) => {
      const clamped = Math.max(0, Math.min(1, nextVol));
      if (onVolumeChange) {
        onVolumeChange(clamped);
        return;
      }
      const el = internalVideoRef.current;
      if (el) {
        el.volume = clamped;
        if (clamped > 0 && el.muted) el.muted = false;
      }
      setUncontrolledVolume(clamped);
      if (clamped > 0) setUncontrolledMuted(false);
    };

    const handleMuteToggle = () => {
      if (onMuteToggle) {
        onMuteToggle();
        return;
      }
      const el = internalVideoRef.current;
      if (el) {
        el.muted = !el.muted;
        setUncontrolledMuted(el.muted);
      } else {
        setUncontrolledMuted((prev) => !prev);
      }
    };

    const handlePlaybackRateChange = (rate: number) => {
      if (onPlaybackRateChange) {
        onPlaybackRateChange(rate);
        return;
      }
      const el = internalVideoRef.current;
      if (el) el.playbackRate = rate;
      setUncontrolledRate(rate);
    };

    const handleLoopChange = (nextLoop: boolean) => {
      if (onLoopChange) {
        onLoopChange(nextLoop);
        return;
      }
      const el = internalVideoRef.current;
      if (el) el.loop = nextLoop;
      setUncontrolledLoop(nextLoop);
    };

    const handlePipToggle = () => {
      if (onPipToggle) {
        onPipToggle();
        return;
      }
      if (typeof document === "undefined") return;
      const el = internalVideoRef.current;
      if (!el || !document.pictureInPictureEnabled) return;
      if (document.pictureInPictureElement) {
        void document.exitPictureInPicture().catch(() => undefined);
      } else {
        void el.requestPictureInPicture().catch(() => undefined);
      }
    };

    const handleFullscreenToggle = () => {
      if (onFullscreenToggle) {
        onFullscreenToggle();
        return;
      }
      if (typeof document === "undefined" || !containerRef.current) return;
      if (document.fullscreenElement) {
        void document.exitFullscreen().catch(() => undefined);
      } else {
        void containerRef.current.requestFullscreen?.().catch(() => undefined);
      }
    };

    const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;
    const bufferedPct = duration > 0 ? Math.min(100, (buffered / duration) * 100) : 0;

    return (
      <div
        ref={mergedContainerRef}
        className={cn(
          "group/video relative bg-black text-zinc-100 select-none",
          variant === "flat" && "rounded-lg border border-zinc-800/80",
          variant === "crt" && "rounded-none border border-zinc-800/80",
          variant === "cinema" && "rounded-none",
          className
        )}
        {...props}
      >
        {/* Viewport */}
        <div
          className={cn(
            "relative aspect-video w-full overflow-hidden bg-black",
            variant === "flat" ? "rounded-lg" : "rounded-none"
          )}
        >
          {children ? (
            children
          ) : (
            <video
              ref={mergedVideoRef}
              src={src}
              poster={poster}
              loop={loop}
              playsInline
              onClick={handlePlayPause}
              onPlay={() => setUncontrolledPlaying(true)}
              onPause={() => setUncontrolledPlaying(false)}
              onEnded={() => setUncontrolledPlaying(false)}
              onTimeUpdate={(e) => setUncontrolledTime(e.currentTarget.currentTime)}
              onLoadedMetadata={(e) =>
                setUncontrolledDuration(
                  Number.isFinite(e.currentTarget.duration) ? e.currentTarget.duration : 0
                )
              }
              onProgress={(e) => {
                const el = e.currentTarget;
                if (el.buffered.length > 0) {
                  setUncontrolledBuffered(el.buffered.end(el.buffered.length - 1));
                }
              }}
              className="h-full w-full cursor-pointer object-contain bg-black"
            />
          )}

          {/* Subtle CRT scanlines + vignette */}
          {variant === "crt" && (
            <>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-[0.12]"
                style={{
                  backgroundImage:
                    "repeating-linear-gradient(0deg, rgba(0,0,0,0.75) 0px, rgba(0,0,0,0.75) 1px, transparent 1px, transparent 3px)",
                }}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{ boxShadow: "inset 0 0 48px rgba(0,0,0,0.65)" }}
              />
            </>
          )}

          {/* Minimal top whisper (no bg, only shown on hover or pause) */}
          {(title || meta) && (
            <div
              className={cn(
                "pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between gap-3 px-4 py-3 drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)] transition-opacity duration-200",
                playing && !menuOpen
                  ? "opacity-0 group-hover/video:opacity-100"
                  : "opacity-100"
              )}
            >
              {title && (
                <span className="truncate text-xs font-medium tracking-tight text-zinc-100">
                  {title}
                </span>
              )}
              {meta && (
                <span className="shrink-0 font-mono text-[10px] tracking-wider text-zinc-300">
                  {meta}
                </span>
              )}
            </div>
          )}

          {/* Ultra-minimal center play button when paused */}
          {!playing && (
            <button
              type="button"
              onClick={handlePlayPause}
              aria-label="Play video"
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-md transition-transform duration-200 hover:scale-105 hover:bg-black/70 cursor-pointer"
            >
              <PlayIcon className="h-4 w-4 ml-0.5" />
            </button>
          )}

          {/* Transparent floating bottom bar — only visible on hover, pause, focus, or menu open */}
          <div
            className={cn(
              "absolute inset-x-0 bottom-0 px-4 pb-3 pt-2 drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)] transition-opacity duration-200",
              playing && !menuOpen
                ? "opacity-0 pointer-events-none group-hover/video:opacity-100 group-hover/video:pointer-events-auto focus-within:opacity-100 focus-within:pointer-events-auto"
                : "opacity-100 pointer-events-auto"
            )}
          >
            <UltraMinimalBar
              playing={playing}
              currentTime={currentTime}
              duration={duration}
              progressPct={progressPct}
              bufferedPct={bufferedPct}
              volume={volume}
              muted={muted}
              playbackRate={playbackRate}
              loop={loop}
              isFullscreen={isFullscreen}
              qualities={qualities}
              quality={quality}
              accent={accent}
              menuOpen={menuOpen}
              setMenuOpen={setMenuOpen}
              onPlayPause={handlePlayPause}
              onSeek={handleSeek}
              onVolumeChange={handleVolumeChange}
              onMuteToggle={handleMuteToggle}
              onPlaybackRateChange={handlePlaybackRateChange}
              onLoopChange={handleLoopChange}
              onPipToggle={handlePipToggle}
              onQualityChange={onQualityChange}
              onFullscreenToggle={handleFullscreenToggle}
            />
          </div>
        </div>
      </div>
    );
  }
);
VideoPlayer.displayName = "VideoPlayer";

interface UltraMinimalBarProps {
  playing: boolean;
  currentTime: number;
  duration: number;
  progressPct: number;
  bufferedPct: number;
  volume: number;
  muted: boolean;
  playbackRate: number;
  loop: boolean;
  isFullscreen: boolean;
  qualities?: string[];
  quality?: string;
  accent: VideoPlayerAccent;
  menuOpen: boolean;
  setMenuOpen: React.Dispatch<React.SetStateAction<boolean>>;
  onPlayPause: () => void;
  onSeek: (seconds: number) => void;
  onVolumeChange: (volume: number) => void;
  onMuteToggle: () => void;
  onPlaybackRateChange: (rate: number) => void;
  onLoopChange: (loop: boolean) => void;
  onPipToggle: () => void;
  onQualityChange?: (quality: string) => void;
  onFullscreenToggle: () => void;
}

function UltraMinimalBar({
  playing,
  currentTime,
  duration,
  progressPct,
  bufferedPct,
  volume,
  muted,
  playbackRate,
  loop,
  isFullscreen,
  qualities,
  quality,
  accent,
  menuOpen,
  setMenuOpen,
  onPlayPause,
  onSeek,
  onVolumeChange,
  onMuteToggle,
  onPlaybackRateChange,
  onLoopChange,
  onPipToggle,
  onQualityChange,
  onFullscreenToggle,
}: UltraMinimalBarProps) {
  const trackRef = React.useRef<HTMLDivElement | null>(null);
  const menuRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen, setMenuOpen]);

  const scrubFromClientX = (clientX: number) => {
    const el = trackRef.current;
    if (!el || duration <= 0) return;
    const rect = el.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    onSeek(ratio * duration);
  };

  const handleTrackPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    scrubFromClientX(e.clientX);
  };

  const handleTrackPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.buttons !== 1) return;
    scrubFromClientX(e.clientX);
  };

  return (
    <div className="space-y-2">
      {/* Razor-thin Rekodo hairline scrubber */}
      <div
        ref={trackRef}
        role="slider"
        tabIndex={0}
        aria-label="Seek timeline"
        aria-valuemin={0}
        aria-valuemax={Math.round(duration)}
        aria-valuenow={Math.round(currentTime)}
        onPointerDown={handleTrackPointerDown}
        onPointerMove={handleTrackPointerMove}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") onSeek(currentTime + 5);
          if (e.key === "ArrowLeft") onSeek(currentTime - 5);
        }}
        className="group/scrub relative flex h-3 w-full cursor-pointer items-center touch-none focus-visible:outline-none"
      >
        <div className="relative h-[3px] w-full bg-zinc-800 transition-all duration-150 group-hover/scrub:h-[5px]">
          {bufferedPct > 0 && (
            <div
              className="absolute inset-y-0 left-0 bg-zinc-600/50"
              style={{ width: `${bufferedPct}%` }}
            />
          )}
          <div
            className={cn("absolute inset-y-0 left-0 transition-[width] duration-75", ACCENT_BG[accent])}
            style={{ width: `${progressPct}%` }}
          />
          <div
            className="absolute top-1/2 h-2.5 w-[2px] -translate-x-1/2 -translate-y-1/2 bg-white opacity-0 transition-opacity duration-150 group-hover/scrub:opacity-100"
            style={{ left: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Single-row minimal controls */}
      <div className="flex items-center justify-between gap-2">
        {/* Left: Ghost Play/Pause + Mono Timecode */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onPlayPause}
            aria-label={playing ? "Pause" : "Play"}
            className={cn(
              "flex h-7 w-7 items-center justify-center rounded-md text-zinc-100 hover:bg-zinc-800/80 transition-colors cursor-pointer",
              playing && ACCENT_TEXT[accent]
            )}
          >
            {playing ? <PauseIcon /> : <PlayIcon className="ml-0.5" />}
          </button>

          <span className="font-mono text-[11px] tabular-nums text-zinc-500">
            <span className="text-zinc-200">{formatTime(currentTime)}</span>
            <span className="mx-1 text-zinc-700">/</span>
            <span>{formatTime(duration)}</span>
          </span>
        </div>

        {/* Right: Volume + Settings Menu + Fullscreen */}
        <div className="flex items-center gap-1">
          <div className="group/vol flex items-center gap-1.5">
            <button
              type="button"
              onClick={onMuteToggle}
              aria-label={muted ? "Unmute" : "Mute"}
              className="flex h-7 w-7 items-center justify-center rounded-md text-zinc-400 hover:bg-zinc-800/80 hover:text-zinc-100 transition-colors cursor-pointer"
            >
              <VolumeIcon muted={muted || volume === 0} />
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.02}
              value={muted ? 0 : volume}
              onChange={(e) => onVolumeChange(Number(e.target.value))}
              aria-label="Volume"
              className="hidden sm:block h-[3px] w-14 cursor-pointer appearance-none bg-zinc-800 accent-white [&::-webkit-slider-thumb]:h-2.5 [&::-webkit-slider-thumb]:w-1 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:bg-white"
            />
          </div>

          {/* Settings Menu */}
          <div ref={menuRef} className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              aria-label="Player menu"
              aria-expanded={menuOpen}
              aria-haspopup="menu"
              className={cn(
                "flex h-7 w-7 items-center justify-center rounded-md text-zinc-400 hover:bg-zinc-800/80 hover:text-zinc-100 transition-colors cursor-pointer",
                menuOpen && "bg-zinc-800/80 text-zinc-100"
              )}
            >
              <MenuIcon />
            </button>

            {menuOpen && (
              <div
                role="menu"
                className="absolute bottom-full right-0 z-30 mb-2 w-48 rounded-md border border-zinc-800/90 bg-zinc-950/95 p-2 shadow-2xl backdrop-blur-md space-y-2.5"
              >
                {/* Playback Speed */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between px-1 font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                    <span>Speed</span>
                    <span className="text-zinc-300">{playbackRate}x</span>
                  </div>
                  <div className="grid grid-cols-3 gap-1">
                    {PLAYBACK_RATES.map((rate) => {
                      const active = playbackRate === rate;
                      return (
                        <button
                          key={rate}
                          type="button"
                          role="menuitemradio"
                          aria-checked={active}
                          onClick={() => onPlaybackRateChange(rate)}
                          className={cn(
                            "rounded px-1.5 py-1 font-mono text-[10px] transition-colors cursor-pointer",
                            active
                              ? cn("bg-zinc-800 font-semibold", ACCENT_TEXT[accent])
                              : "text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100"
                          )}
                        >
                          {rate}x
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Optional Quality Selector */}
                {qualities && qualities.length > 0 && (
                  <div className="border-t border-zinc-800/80 pt-2 space-y-1.5">
                    <div className="px-1 font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                      Quality
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {qualities.map((q) => {
                        const active = quality === q;
                        return (
                          <button
                            key={q}
                            type="button"
                            role="menuitemradio"
                            aria-checked={active}
                            onClick={() => {
                              onQualityChange?.(q);
                              setMenuOpen(false);
                            }}
                            className={cn(
                              "rounded px-2 py-1 font-mono text-[10px] transition-colors cursor-pointer",
                              active
                                ? cn("bg-zinc-800 font-semibold", ACCENT_TEXT[accent])
                                : "text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100"
                            )}
                          >
                            {q}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Loop & PiP */}
                <div className="border-t border-zinc-800/80 pt-1.5 space-y-0.5">
                  <button
                    type="button"
                    role="menuitemcheckbox"
                    aria-checked={loop}
                    onClick={() => onLoopChange(!loop)}
                    className="flex w-full items-center justify-between rounded px-2 py-1.5 text-xs text-zinc-300 hover:bg-zinc-900 hover:text-white transition-colors cursor-pointer"
                  >
                    <span>Loop</span>
                    <span
                      className={cn(
                        "font-mono text-[10px] uppercase",
                        loop ? ACCENT_TEXT[accent] : "text-zinc-600"
                      )}
                    >
                      {loop ? "ON" : "OFF"}
                    </span>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      onPipToggle();
                      setMenuOpen(false);
                    }}
                    className="flex w-full items-center justify-between rounded px-2 py-1.5 text-xs text-zinc-300 hover:bg-zinc-900 hover:text-white transition-colors cursor-pointer"
                  >
                    <span>Picture-in-Picture</span>
                    <span className="font-mono text-[10px] uppercase text-zinc-500">PIP</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onFullscreenToggle}
            aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
            className="flex h-7 w-7 items-center justify-center rounded-md text-zinc-400 hover:bg-zinc-800/80 hover:text-zinc-100 transition-colors cursor-pointer"
          >
            <FullscreenIcon active={isFullscreen} />
          </button>
        </div>
      </div>
    </div>
  );
}
