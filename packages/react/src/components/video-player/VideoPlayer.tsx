import * as React from "react";
import { cn } from "../../theme/utils";

export type VideoPlayerVariant = "flat" | "cinema" | "crt";
export type VideoPlayerAccent = "violet" | "amber" | "rose";

export interface VideoPlayerSubtitleOption {
  id: string | number;
  label: string;
  language?: string;
}

export interface VideoPlayerAudioTrack {
  id: string;
  label: string;
  language?: string;
}

export interface VideoPlayerChapter {
  id?: string;
  title: string;
  startTime: number;
  endTime?: number;
  /** Optional explicit thumbnail image URL (otherwise falls back to the first matching frame from `thumbnails` VTT). */
  thumbnail?: string;
}

interface ThumbnailCue {
  start: number;
  end: number;
  src: string;
  x?: number;
  y?: number;
  w?: number;
  h?: number;
}

function parseVttTimestamp(raw: string): number {
  const parts = raw.trim().split(":").map(Number);
  if (parts.some((n) => Number.isNaN(n))) return 0;
  if (parts.length === 3) {
    return parts[0] * 3600 + parts[1] * 60 + parts[2];
  }
  if (parts.length === 2) {
    return parts[0] * 60 + parts[1];
  }
  return parts[0] ?? 0;
}

function parseThumbnailVtt(vttText: string, vttUrl: string): ThumbnailCue[] {
  const cues: ThumbnailCue[] = [];
  const base =
    typeof window !== "undefined"
      ? new URL(vttUrl, window.location.href).href
      : vttUrl;
  const blocks = vttText.replace(/\r\n/g, "\n").split(/\n\n+/);

  for (const block of blocks) {
    const lines = block
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
    const timeLineIdx = lines.findIndex((l) => l.includes("-->"));
    if (timeLineIdx === -1) continue;

    const [startRaw, endRaw] = lines[timeLineIdx].split("-->");
    const payload = lines[timeLineIdx + 1];
    if (!startRaw || !endRaw || !payload) continue;

    const start = parseVttTimestamp(startRaw);
    const end = parseVttTimestamp(endRaw.trim().split(/\s+/)[0]);
    const [rawPath, hash] = payload.split("#");
    let resolvedSrc = rawPath;
    try {
      resolvedSrc = new URL(rawPath, base).href;
    } catch {
      resolvedSrc = rawPath;
    }

    let x: number | undefined;
    let y: number | undefined;
    let w: number | undefined;
    let h: number | undefined;

    if (hash) {
      const match = hash.match(/xywh=(\d+),(\d+),(\d+),(\d+)/);
      if (match) {
        x = Number(match[1]);
        y = Number(match[2]);
        w = Number(match[3]);
        h = Number(match[4]);
      }
    }

    cues.push({ start, end, src: resolvedSrc, x, y, w, h });
  }

  return cues;
}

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

const ACCENT_HOVER_BG: Record<VideoPlayerAccent, string> = {
  violet: "hover:bg-violet-600/95 hover:border-violet-400/60",
  amber: "hover:bg-amber-500/95 hover:border-amber-300/60 hover:text-zinc-950",
  rose: "hover:bg-rose-600/95 hover:border-rose-400/60",
};

const CONTROL_BTN_BASE =
  "flex h-10 w-10 items-center justify-center rounded-full text-white/90 transition-all duration-150 hover:bg-white/10 hover:text-white active:scale-95 cursor-pointer drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)]";

const PLAYBACK_RATES = [0.5, 0.75, 1, 1.25, 1.5, 2] as const;
const CAPTION_SCALES = [
  { label: "75%", value: 0.75 },
  { label: "100%", value: 1 },
  { label: "125%", value: 1.25 },
  { label: "150%", value: 1.5 },
] as const;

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
    <svg className={cn("h-6 w-6 fill-current", className)} viewBox="0 0 24 24">
      <polygon points="6 4 20 12 6 20 6 4" />
    </svg>
  );
}

function PauseIcon({ className }: { className?: string }) {
  return (
    <svg className={cn("h-6 w-6 fill-current", className)} viewBox="0 0 24 24">
      <rect x="6" y="4" width="4.2" height="16" rx="1" />
      <rect x="13.8" y="4" width="4.2" height="16" rx="1" />
    </svg>
  );
}

function VolumeIcon({ muted, className }: { muted: boolean; className?: string }) {
  return muted ? (
    <svg
      className={cn("h-6 w-6", className)}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
      <line x1="22" y1="9" x2="16" y2="15" />
      <line x1="16" y1="9" x2="22" y2="15" />
    </svg>
  ) : (
    <svg
      className={cn("h-6 w-6", className)}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
      <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
      <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
    </svg>
  );
}

function SettingsIcon({ className }: { className?: string }) {
  return (
    <svg
      className={cn("h-6 w-6", className)}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  );
}

function PipIcon({ className }: { className?: string }) {
  return (
    <svg
      className={cn("h-6 w-6", className)}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <rect x="12" y="11" width="7" height="6" rx="1" fill="currentColor" />
    </svg>
  );
}

function SkipBackIcon({ className }: { className?: string }) {
  return (
    <svg
      className={cn("h-6 w-6", className)}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
      <path d="M3 3v5h5" />
      <text
        x="12"
        y="15"
        textAnchor="middle"
        fontSize="7"
        fontWeight="700"
        fill="currentColor"
        stroke="none"
        fontFamily="monospace"
      >
        10
      </text>
    </svg>
  );
}

function SkipForwardIcon({ className }: { className?: string }) {
  return (
    <svg
      className={cn("h-6 w-6", className)}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M21 12a9 9 0 1 1-3-6.7L21 8" />
      <path d="M21 3v5h-5" />
      <text
        x="12"
        y="15"
        textAnchor="middle"
        fontSize="7"
        fontWeight="700"
        fill="currentColor"
        stroke="none"
        fontFamily="monospace"
      >
        10
      </text>
    </svg>
  );
}

function ChevronRightIcon({ className }: { className?: string }) {
  return (
    <svg
      className={cn("h-3.5 w-3.5", className)}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m9 18 6-6-6-6" />
    </svg>
  );
}

function ChevronLeftIcon({ className }: { className?: string }) {
  return (
    <svg
      className={cn("h-3.5 w-3.5", className)}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m15 18-6-6 6-6" />
    </svg>
  );
}

function CheckIcon({ className }: { className?: string }) {
  return (
    <svg
      className={cn("h-3.5 w-3.5", className)}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

function FullscreenIcon({ active, className }: { active: boolean; className?: string }) {
  return active ? (
    <svg
      className={cn("h-6 w-6", className)}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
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
      className={cn("h-6 w-6", className)}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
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

function CaptionsIcon({ className }: { className?: string }) {
  return (
    <svg
      className={cn("h-6 w-6", className)}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="2" y="5" width="20" height="14" rx="2" />
      <path d="M10 10.5a2 2 0 1 0 0 3" />
      <path d="M16 10.5a2 2 0 1 0 0 3" />
    </svg>
  );
}

function ChaptersIcon({ className }: { className?: string }) {
  return (
    <svg
      className={cn("h-6 w-6", className)}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <line x1="8" y1="6" x2="21" y2="6" />
      <line x1="8" y1="12" x2="21" y2="12" />
      <line x1="8" y1="18" x2="21" y2="18" />
      <circle cx="3.5" cy="6" r="1" fill="currentColor" />
      <circle cx="3.5" cy="12" r="1" fill="currentColor" />
      <circle cx="3.5" cy="18" r="1" fill="currentColor" />
    </svg>
  );
}

function CameraIcon({ className }: { className?: string }) {
  return (
    <svg
      className={cn("h-6 w-6", className)}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
      <circle cx="12" cy="13" r="3" />
    </svg>
  );
}

export interface VideoPlayerProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "onVolumeChange"> {
  /** Video source URL (optional when supplying custom media via `children`). */
  src?: string;
  /** Poster image URL displayed before playback. */
  poster?: string;
  /** Optional WebVTT thumbnail sprite manifest URL for timeline scrub previews. */
  thumbnails?: string;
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
  /** Controlled Picture-in-Picture state. */
  isPiP?: boolean;
  /** Optional selectable quality labels displayed in the settings menu. */
  qualities?: string[];
  /** Currently active quality label. */
  quality?: string;
  /** Optional selectable audio tracks displayed under the Audio category. */
  audioTracks?: VideoPlayerAudioTrack[];
  /** Currently active audio track id. */
  activeAudioTrack?: string;
  /** Optional subtitle/caption tracks selectable inside the player controls. */
  subtitles?: VideoPlayerSubtitleOption[];
  /** Currently active subtitle track id, or `null` / `-1` when disabled. */
  activeSubtitle?: string | number | null;
  /** Optional chapter markers highlighted along the seek scrubber and preview tooltip. */
  chapters?: VideoPlayerChapter[];
  /** Seek step in seconds when using Left/Right arrows on the focused scrub bar. Default: `5`. */
  seekStep?: number;
  /** Skip back/forward button step in seconds. Default: `10`. */
  skipStep?: number;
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
  /** Callback invoked when Picture-in-Picture is clicked. */
  onPipToggle?: () => void;
  /** Callback invoked when a quality option is selected in the settings menu. */
  onQualityChange?: (quality: string) => void;
  /** Callback invoked when an audio track is selected in the settings menu. */
  onAudioTrackChange?: (id: string) => void;
  /** Callback invoked when a subtitle track is toggled or selected (`null` disables subtitles). */
  onSubtitleChange?: (id: string | number | null) => void;
  /** Enable the camera frame-capture button in the control bar. Default: `true`. */
  enableScreenshot?: boolean;
  /** Optional callback invoked with the captured PNG data URL when screenshot is taken. */
  onScreenshot?: (dataUrl: string) => void;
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
      thumbnails,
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
      isPiP: controlledPiP,
      qualities,
      quality,
      audioTracks,
      activeAudioTrack,
      subtitles,
      activeSubtitle,
      chapters,
      seekStep = 5,
      skipStep = 10,
      enableScreenshot = true,
      onPlayPause,
      onSeek,
      onVolumeChange,
      onMuteToggle,
      onPlaybackRateChange,
      onLoopChange,
      onPipToggle,
      onQualityChange,
      onAudioTrackChange,
      onSubtitleChange,
      onScreenshot,
      onFullscreenToggle,
      videoRef: externalVideoRef,
      children,
      className,
      ...props
    },
    ref
  ) => {
    const containerRef = React.useRef<HTMLDivElement | null>(null);
    const viewportRef = React.useRef<HTMLDivElement | null>(null);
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
    const [chaptersOpen, setChaptersOpen] = React.useState(false);
    const [isScrubbing, setIsScrubbing] = React.useState(false);
    const [shutterFlash, setShutterFlash] = React.useState(false);
    const [captionScale, setCaptionScale] = React.useState<number>(1);
    const [thumbnailCues, setThumbnailCues] = React.useState<ThumbnailCue[]>([]);
    const [activeCueLines, setActiveCueLines] = React.useState<string[]>([]);
    const [overlayHeight, setOverlayHeight] = React.useState<number>(400);
    const anyPopoverOpen = menuOpen || chaptersOpen;

    // Observe actual video viewport height and expose it as --rkd-overlay-height for proportional caption scaling
    React.useEffect(() => {
      const el = viewportRef.current;
      if (!el || typeof ResizeObserver === "undefined") return;
      const updateHeight = (height: number) => {
        if (height > 0) setOverlayHeight(Math.round(height));
      };
      updateHeight(el.getBoundingClientRect().height);
      const ro = new ResizeObserver((entries) => {
        updateHeight(entries[0]?.contentRect.height ?? 0);
      });
      ro.observe(el);
      return () => ro.disconnect();
    }, []);

    // Mirror active TextTrack cues into custom DOM overlay for consistent, smooth captions
    React.useEffect(() => {
      const video = internalVideoRef.current;
      if (!video || !video.textTracks) return;

      const syncCues = () => {
        const lines: string[] = [];
        const list = video.textTracks;
        for (let i = 0; i < list.length; i++) {
          const track = list[i];
          if (track.mode === "showing" && track.activeCues) {
            for (let j = 0; j < track.activeCues.length; j++) {
              const cue = track.activeCues[j] as { text?: string };
              if (cue?.text) {
                lines.push(cue.text.replace(/<[^>]+>/g, ""));
              }
            }
          }
        }
        setActiveCueLines((prev) =>
          prev.length === lines.length && prev.every((l, idx) => l === lines[idx])
            ? prev
            : lines
        );
      };

      const boundTracks = new Set<TextTrack>();
      const bindAllTracks = () => {
        const list = video.textTracks;
        for (let i = 0; i < list.length; i++) {
          const t = list[i];
          if (!boundTracks.has(t)) {
            t.addEventListener("cuechange", syncCues);
            boundTracks.add(t);
          }
        }
        syncCues();
      };

      bindAllTracks();
      video.textTracks.addEventListener?.("change", bindAllTracks);
      video.textTracks.addEventListener?.("addtrack", bindAllTracks);
      video.textTracks.addEventListener?.("removetrack", bindAllTracks);
      video.addEventListener("timeupdate", syncCues);
      video.addEventListener("seeked", syncCues);

      return () => {
        video.textTracks.removeEventListener?.("change", bindAllTracks);
        video.textTracks.removeEventListener?.("addtrack", bindAllTracks);
        video.textTracks.removeEventListener?.("removetrack", bindAllTracks);
        video.removeEventListener("timeupdate", syncCues);
        video.removeEventListener("seeked", syncCues);
        for (const t of boundTracks) {
          t.removeEventListener("cuechange", syncCues);
        }
      };
    }, [activeSubtitle, src]);

    React.useEffect(() => {
      if (!thumbnails || typeof fetch === "undefined") {
        setThumbnailCues([]);
        return;
      }
      let cancelled = false;
      fetch(thumbnails)
        .then((res) => (res.ok ? res.text() : ""))
        .then((text) => {
          if (!cancelled && text) {
            setThumbnailCues(parseThumbnailVtt(text, thumbnails));
          }
        })
        .catch(() => {
          if (!cancelled) setThumbnailCues([]);
        });
      return () => {
        cancelled = true;
      };
    }, [thumbnails]);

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
    const isPiP = controlledPiP ?? false;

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

    const handleScreenshot = () => {
      const video = internalVideoRef.current;
      if (!video || video.videoWidth === 0 || video.videoHeight === 0) return;
      try {
        const canvas = document.createElement("canvas");
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL("image/png");

        setShutterFlash(true);
        window.setTimeout(() => setShutterFlash(false), 160);

        onScreenshot?.(dataUrl);

        const slug = (title || "frame")
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "");
        const stamp = formatTime(currentTime).replace(/:/g, "-");
        const link = document.createElement("a");
        link.href = dataUrl;
        link.download = `${slug || "frame"}-${stamp}.png`;
        link.click();
      } catch {
        // Ignore tainted canvas errors on cross-origin videos without CORS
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
        data-controls-visible={!playing || anyPopoverOpen ? "true" : "false"}
        data-scrubbing={isScrubbing ? "true" : "false"}
        className={cn(
          "rkd-video-player group/video relative bg-black text-zinc-100 select-none",
          variant === "flat" && "rounded-lg border border-zinc-800/80",
          variant === "crt" && "rounded-none border border-zinc-800/80",
          variant === "cinema" && "rounded-none",
          className
        )}
        {...props}
      >
        {/* Viewport */}
        <div
          ref={viewportRef}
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
                playing && !anyPopoverOpen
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

          {/* Subtle camera shutter flash */}
          {shutterFlash && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-30 bg-white/35 transition-opacity duration-150"
            />
          )}

          {/* Wide rounded-rectangle center play button */}
          {!playing && (
            <button
              type="button"
              onClick={handlePlayPause}
              aria-label="Play video"
              className={cn(
                "absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2 flex h-14 w-20 items-center justify-center rounded-2xl border border-white/15 bg-zinc-950/80 text-white shadow-[0_8px_32px_rgba(0,0,0,0.65)] backdrop-blur-md transition-all duration-150 hover:scale-105 active:scale-95 cursor-pointer",
                ACCENT_HOVER_BG[accent]
              )}
            >
              <PlayIcon className="h-8 w-8 ml-1" />
            </button>
          )}

          {/* Dynamic container-scaled captions overlay */}
          {activeCueLines.length > 0 && (
            <div
              aria-live="polite"
              style={
                {
                  "--rkd-overlay-height": `${overlayHeight}px`,
                  "--rkd-cue-scale": String(captionScale),
                } as React.CSSProperties
              }
              className={cn(
                "rkd-video-captions pointer-events-none absolute inset-x-4 z-10 flex flex-col items-center gap-1 text-center transition-[bottom,opacity] duration-200 ease-out",
                playing && !anyPopoverOpen
                  ? "bottom-[6%] group-hover/video:bottom-[84px] group-has-[:focus-visible]/video:bottom-[84px]"
                  : "bottom-[84px]",
                isScrubbing ? "opacity-25" : "opacity-100"
              )}
            >
              {activeCueLines.map((line, idx) => (
                <div key={`${idx}-${line}`} className="max-w-[94%] text-center">
                  <span className="rkd-video-cue whitespace-pre-line font-medium">
                    {line}
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* Tight floating bottom bar with subtle gradient scrim */}
          <div
            className={cn(
              "absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/80 via-black/35 to-transparent px-3 pb-3 pt-7 transition-opacity duration-200",
              playing && !anyPopoverOpen
                ? "opacity-0 pointer-events-none group-hover/video:opacity-100 group-hover/video:pointer-events-auto has-[:focus-visible]:opacity-100 has-[:focus-visible]:pointer-events-auto"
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
              isPiP={isPiP}
              qualities={qualities}
              quality={quality}
              audioTracks={audioTracks}
              activeAudioTrack={activeAudioTrack}
              subtitles={subtitles}
              activeSubtitle={activeSubtitle}
              chapters={chapters}
              thumbnailCues={thumbnailCues}
              seekStep={seekStep}
              skipStep={skipStep}
              accent={accent}
              menuOpen={menuOpen}
              setMenuOpen={setMenuOpen}
              chaptersOpen={chaptersOpen}
              setChaptersOpen={setChaptersOpen}
              captionScale={captionScale}
              onCaptionScaleChange={setCaptionScale}
              onScrubbingChange={setIsScrubbing}
              onPlayPause={handlePlayPause}
              onSeek={handleSeek}
              onVolumeChange={handleVolumeChange}
              onMuteToggle={handleMuteToggle}
              onPlaybackRateChange={handlePlaybackRateChange}
              onLoopChange={handleLoopChange}
              onPipToggle={handlePipToggle}
              onQualityChange={onQualityChange}
              onAudioTrackChange={onAudioTrackChange}
              onSubtitleChange={onSubtitleChange}
              enableScreenshot={enableScreenshot}
              onScreenshot={handleScreenshot}
              onFullscreenToggle={handleFullscreenToggle}
            />
          </div>
        </div>
      </div>
    );
  }
);
VideoPlayer.displayName = "VideoPlayer";

type SettingsMenuView = "main" | "speed" | "quality" | "audio" | "captions";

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
  isPiP: boolean;
  qualities?: string[];
  quality?: string;
  audioTracks?: VideoPlayerAudioTrack[];
  activeAudioTrack?: string;
  subtitles?: VideoPlayerSubtitleOption[];
  activeSubtitle?: string | number | null;
  chapters?: VideoPlayerChapter[];
  thumbnailCues: ThumbnailCue[];
  seekStep: number;
  skipStep: number;
  accent: VideoPlayerAccent;
  menuOpen: boolean;
  setMenuOpen: React.Dispatch<React.SetStateAction<boolean>>;
  chaptersOpen: boolean;
  setChaptersOpen: React.Dispatch<React.SetStateAction<boolean>>;
  captionScale: number;
  onCaptionScaleChange: (scale: number) => void;
  onScrubbingChange: (scrubbing: boolean) => void;
  onPlayPause: () => void;
  onSeek: (seconds: number) => void;
  onVolumeChange: (volume: number) => void;
  onMuteToggle: () => void;
  onPlaybackRateChange: (rate: number) => void;
  onLoopChange: (loop: boolean) => void;
  onPipToggle: () => void;
  onQualityChange?: (quality: string) => void;
  onAudioTrackChange?: (id: string) => void;
  onSubtitleChange?: (id: string | number | null) => void;
  enableScreenshot: boolean;
  onScreenshot: () => void;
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
  isPiP,
  qualities,
  quality,
  audioTracks,
  activeAudioTrack,
  subtitles,
  activeSubtitle,
  chapters,
  thumbnailCues,
  seekStep,
  skipStep,
  accent,
  menuOpen,
  setMenuOpen,
  chaptersOpen,
  setChaptersOpen,
  captionScale,
  onCaptionScaleChange,
  onScrubbingChange,
  onPlayPause,
  onSeek,
  onVolumeChange,
  onMuteToggle,
  onPlaybackRateChange,
  onLoopChange,
  onPipToggle,
  onQualityChange,
  onAudioTrackChange,
  onSubtitleChange,
  enableScreenshot,
  onScreenshot,
  onFullscreenToggle,
}: UltraMinimalBarProps) {
  const trackRef = React.useRef<HTMLDivElement | null>(null);
  const menuRef = React.useRef<HTMLDivElement | null>(null);
  const chaptersRef = React.useRef<HTMLDivElement | null>(null);
  const lastSubtitleRef = React.useRef<string | number | null>(null);
  const [menuView, setMenuView] = React.useState<SettingsMenuView>("main");
  const [hoverScrub, setHoverScrub] = React.useState<{
    time: number;
    pct: number;
  } | null>(null);

  const hasSubtitles = Boolean(subtitles && subtitles.length > 0);
  const hasQualities = Boolean(qualities && qualities.length > 0);
  const hasAudioTracks = Boolean(audioTracks && audioTracks.length > 0);
  const isSubtitleActive =
    activeSubtitle !== undefined &&
    activeSubtitle !== null &&
    activeSubtitle !== -1;

  const activeSubtitleLabel = React.useMemo(() => {
    if (!isSubtitleActive || !subtitles) return "Off";
    return subtitles.find((s) => s.id === activeSubtitle)?.label ?? "On";
  }, [isSubtitleActive, subtitles, activeSubtitle]);

  const activeAudioLabel = React.useMemo(() => {
    if (!audioTracks || audioTracks.length === 0) return "Original";
    return (
      audioTracks.find((t) => t.id === activeAudioTrack)?.label ??
      audioTracks[0].label
    );
  }, [audioTracks, activeAudioTrack]);

  React.useEffect(() => {
    if (!menuOpen) {
      setMenuView("main");
    }
  }, [menuOpen]);

  React.useEffect(() => {
    if (isSubtitleActive && activeSubtitle !== undefined) {
      lastSubtitleRef.current = activeSubtitle;
    }
  }, [isSubtitleActive, activeSubtitle]);

  const handleToggleCaptions = () => {
    if (!subtitles || subtitles.length === 0 || !onSubtitleChange) return;
    if (isSubtitleActive) {
      onSubtitleChange(null);
    } else {
      const target =
        lastSubtitleRef.current !== null &&
        subtitles.some((s) => s.id === lastSubtitleRef.current)
          ? lastSubtitleRef.current
          : subtitles[0].id;
      onSubtitleChange(target);
    }
  };

  React.useEffect(() => {
    if (!menuOpen && !chaptersOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (menuOpen && menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
      if (
        chaptersOpen &&
        chaptersRef.current &&
        !chaptersRef.current.contains(e.target as Node)
      ) {
        setChaptersOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        setChaptersOpen(false);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen, setMenuOpen, chaptersOpen, setChaptersOpen]);

  const getScrubAtClientX = (clientX: number) => {
    const el = trackRef.current;
    if (!el || duration <= 0) return null;
    const rect = el.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    return { time: ratio * duration, pct: ratio * 100 };
  };

  const handleTrackPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const scrub = getScrubAtClientX(e.clientX);
    if (!scrub) return;
    setHoverScrub(scrub);
    onScrubbingChange(true);
    onSeek(scrub.time);
  };

  const handleTrackPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const scrub = getScrubAtClientX(e.clientX);
    if (scrub) {
      setHoverScrub(scrub);
    }
    if (e.buttons === 1 && scrub) {
      onScrubbingChange(true);
      onSeek(scrub.time);
    }
  };

  const handleTrackPointerUp = () => {
    onScrubbingChange(false);
  };

  const handleTrackPointerLeave = () => {
    setHoverScrub(null);
    onScrubbingChange(false);
  };

  const chapterSegments = React.useMemo(() => {
    if (!chapters || chapters.length === 0 || duration <= 0) return [];
    const sorted = [...chapters].sort((a, b) => a.startTime - b.startTime);
    return sorted.map((ch, idx) => {
      const start = Math.max(0, Math.min(duration, ch.startTime));
      const nextStart =
        idx + 1 < sorted.length ? sorted[idx + 1].startTime : duration;
      const end = Math.max(
        start,
        Math.min(duration, ch.endTime ?? nextStart)
      );
      return {
        key: ch.id ?? `${idx}-${ch.title}`,
        title: ch.title,
        thumbnail: ch.thumbnail,
        start,
        end,
        startPct: (start / duration) * 100,
        widthPct: ((end - start) / duration) * 100,
      };
    });
  }, [chapters, duration]);

  const hoveredChapter = React.useMemo(() => {
    if (!hoverScrub || chapterSegments.length === 0) return null;
    const t = hoverScrub.time;
    return (
      chapterSegments.find((c) => t >= c.start && t < c.end) ??
      (t >= chapterSegments[chapterSegments.length - 1].start
        ? chapterSegments[chapterSegments.length - 1]
        : null)
    );
  }, [hoverScrub, chapterSegments]);

  const currentChapter = React.useMemo(() => {
    if (chapterSegments.length === 0) return null;
    return (
      chapterSegments.find((c) => currentTime >= c.start && currentTime < c.end) ??
      (currentTime >= chapterSegments[chapterSegments.length - 1].start
        ? chapterSegments[chapterSegments.length - 1]
        : chapterSegments[0])
    );
  }, [currentTime, chapterSegments]);

  const getThumbnailCueAt = React.useCallback(
    (time: number): ThumbnailCue | null => {
      if (thumbnailCues.length === 0) return null;
      const found = thumbnailCues.find((c) => time >= c.start && time < c.end);
      if (found) return found;
      if (time >= thumbnailCues[thumbnailCues.length - 1].start) {
        return thumbnailCues[thumbnailCues.length - 1];
      }
      return thumbnailCues[0];
    },
    [thumbnailCues]
  );

  const activeThumbnail = React.useMemo(() => {
    if (!hoverScrub) return null;
    return getThumbnailCueAt(hoverScrub.time);
  }, [hoverScrub, getThumbnailCueAt]);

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
        onPointerUp={handleTrackPointerUp}
        onPointerLeave={handleTrackPointerLeave}
        onPointerCancel={handleTrackPointerLeave}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") {
            e.preventDefault();
            onSeek(currentTime + seekStep);
          }
          if (e.key === "ArrowLeft") {
            e.preventDefault();
            onSeek(currentTime - seekStep);
          }
        }}
        className="group/scrub relative flex h-3 w-full cursor-pointer items-center touch-none focus-visible:outline-none"
      >
        {/* Scrubbing Thumbnail Preview Tooltip */}
        {hoverScrub && duration > 0 && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-full z-20 mb-2.5 -translate-x-1/2 flex flex-col items-center gap-1"
            style={{
              left: activeThumbnail
                ? `clamp(84px, ${hoverScrub.pct}%, calc(100% - 84px))`
                : `clamp(24px, ${hoverScrub.pct}%, calc(100% - 24px))`,
            }}
          >
            {activeThumbnail && (
              <div
                className="overflow-hidden rounded border border-zinc-700/80 bg-black shadow-2xl"
                style={{
                  width: activeThumbnail.w ?? 160,
                  height: activeThumbnail.h ?? 90,
                  backgroundImage: `url("${activeThumbnail.src}")`,
                  backgroundPosition:
                    activeThumbnail.x !== undefined &&
                    activeThumbnail.y !== undefined
                      ? `-${activeThumbnail.x}px -${activeThumbnail.y}px`
                      : "center",
                  backgroundRepeat: "no-repeat",
                  backgroundSize:
                    activeThumbnail.x !== undefined ? "auto" : "cover",
                }}
              />
            )}
            <div className="flex items-center gap-1.5 rounded bg-zinc-950/90 px-2 py-0.5 border border-zinc-800/80 shadow-md max-w-[200px]">
              <span className="font-mono text-[10px] tabular-nums text-zinc-100 shrink-0">
                {formatTime(hoverScrub.time)}
              </span>
              {hoveredChapter && (
                <>
                  <span className="text-zinc-600 text-[10px]">·</span>
                  <span className="truncate font-mono text-[10px] text-zinc-300">
                    {hoveredChapter.title}
                  </span>
                </>
              )}
            </div>
          </div>
        )}

        <div className="relative h-2 w-full rounded-sm bg-zinc-900/90 ring-1 ring-white/10 transition-all duration-150 group-hover/scrub:h-2.5">
          {bufferedPct > 0 && (
            <div
              className="absolute inset-y-0 left-0 rounded-l-sm bg-zinc-600/60"
              style={{ width: `${bufferedPct}%` }}
            />
          )}
          {/* Hovered chapter segment highlight */}
          {hoveredChapter && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-y-[1px] bg-white/35 transition-all duration-100"
              style={{
                left: `${hoveredChapter.startPct}%`,
                width: `${hoveredChapter.widthPct}%`,
              }}
            />
          )}
          <div
            className={cn("absolute inset-y-0 left-0 rounded-l-sm transition-[width] duration-75", ACCENT_BG[accent])}
            style={{ width: `${progressPct}%` }}
          />
          {/* Chapter boundary notches */}
          {chapterSegments.slice(1).map((seg) => (
            <div
              key={seg.key}
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 w-[3px] -translate-x-1/2 bg-black z-10"
              style={{ left: `${seg.startPct}%` }}
            />
          ))}
          {hoverScrub && (
            <div
              className="absolute top-1/2 h-3.5 w-[2px] -translate-x-1/2 -translate-y-1/2 bg-white/80 z-10"
              style={{ left: `${hoverScrub.pct}%` }}
            />
          )}
          <div
            className="absolute top-1/2 h-4 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.65)] transition-transform duration-150 group-hover/scrub:scale-110 z-20"
            style={{ left: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Tight, bold single-row controls */}
      <div className="flex items-center justify-between gap-2">
        {/* Left: Play/Pause + Skip ±10s + Timecode */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onPlayPause}
            aria-label={playing ? "Pause" : "Play"}
            className={cn(
              CONTROL_BTN_BASE,
              playing && ACCENT_TEXT[accent]
            )}
          >
            {playing ? <PauseIcon /> : <PlayIcon className="ml-0.5" />}
          </button>

          <button
            type="button"
            onClick={() => onSeek(currentTime - skipStep)}
            aria-label={`Skip back ${skipStep} seconds`}
            className={cn(CONTROL_BTN_BASE, "hidden sm:flex")}
          >
            <SkipBackIcon />
          </button>

          <button
            type="button"
            onClick={() => onSeek(currentTime + skipStep)}
            aria-label={`Skip forward ${skipStep} seconds`}
            className={cn(CONTROL_BTN_BASE, "hidden sm:flex")}
          >
            <SkipForwardIcon />
          </button>

          <span className="ml-1.5 font-mono text-xs font-semibold tabular-nums text-white/60 drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]">
            <span className="text-white">{formatTime(currentTime)}</span>
            <span className="mx-1 text-white/40">/</span>
            <span>{formatTime(duration)}</span>
          </span>
        </div>

        {/* Right: Hover-expand Volume + CC + PiP + Settings + Fullscreen */}
        <div className="flex items-center gap-0.5">
          {/* Volume: icon-only until hover, slides icon left to reveal slider */}
          <div className="group/vol flex items-center">
            <button
              type="button"
              onClick={onMuteToggle}
              aria-label={muted ? "Unmute" : "Mute"}
              className={CONTROL_BTN_BASE}
            >
              <VolumeIcon muted={muted || volume === 0} />
            </button>
            <div className="flex items-center overflow-hidden w-0 opacity-0 transition-all duration-200 ease-out group-hover/vol:w-20 group-hover/vol:opacity-100 group-focus-within/vol:w-20 group-focus-within/vol:opacity-100">
              <input
                type="range"
                min={0}
                max={1}
                step={0.02}
                value={muted ? 0 : volume}
                onChange={(e) => onVolumeChange(Number(e.target.value))}
                aria-label="Volume"
                className="ml-1 mr-2 h-1.5 w-16 cursor-pointer appearance-none rounded-full bg-white/25 accent-white [&::-webkit-slider-thumb]:h-3.5 [&::-webkit-slider-thumb]:w-3.5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:shadow"
              />
            </div>
          </div>

          {/* Direct Chapters Icon & Popover */}
          {chapterSegments.length > 0 && (
            <div ref={chaptersRef} className="relative">
              <button
                type="button"
                onClick={() => {
                  setChaptersOpen((o) => !o);
                  setMenuOpen(false);
                }}
                aria-label="Chapters"
                aria-expanded={chaptersOpen}
                aria-haspopup="menu"
                className={cn(
                  CONTROL_BTN_BASE,
                  chaptersOpen && cn("bg-white/15", ACCENT_TEXT[accent])
                )}
              >
                <ChaptersIcon />
              </button>

              {chaptersOpen && (
                <div
                  role="menu"
                  className="absolute bottom-full right-0 z-30 mb-2 w-72 max-h-72 overflow-y-auto rounded-lg border border-zinc-800/90 bg-zinc-950/95 p-1.5 shadow-2xl backdrop-blur-xl space-y-1"
                >
                  <div className="border-b border-zinc-800/80 px-2 pb-1.5 pt-1 font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                    Chapters
                  </div>
                  {chapterSegments.map((seg) => {
                    const active = currentChapter?.key === seg.key;
                    const cue = seg.thumbnail ? null : getThumbnailCueAt(seg.start);
                    const tileW = cue?.w ?? 160;
                    const tileH = cue?.h ?? 90;
                    const thumbW = 80;
                    const thumbH = Math.round((thumbW / tileW) * tileH);
                    const scale = thumbW / tileW;

                    return (
                      <button
                        key={seg.key}
                        type="button"
                        role="menuitemradio"
                        aria-checked={active}
                        onClick={() => {
                          onSeek(seg.start);
                          setChaptersOpen(false);
                        }}
                        className={cn(
                          "flex w-full items-center gap-2.5 rounded-md p-1.5 text-left transition-colors cursor-pointer",
                          active
                            ? "bg-white/[0.09]"
                            : "hover:bg-white/[0.06]"
                        )}
                      >
                        {(seg.thumbnail || cue) && (
                          <div
                            className={cn(
                              "relative shrink-0 overflow-hidden rounded border bg-black",
                              active ? "border-white/40" : "border-zinc-800"
                            )}
                            style={{ width: thumbW, height: thumbH }}
                          >
                            {seg.thumbnail ? (
                              <img
                                src={seg.thumbnail}
                                alt=""
                                className="h-full w-full object-cover"
                              />
                            ) : cue ? (
                              <div
                                style={{
                                  width: tileW,
                                  height: tileH,
                                  transform: `scale(${scale})`,
                                  transformOrigin: "top left",
                                  backgroundImage: `url("${cue.src}")`,
                                  backgroundPosition:
                                    cue.x !== undefined && cue.y !== undefined
                                      ? `-${cue.x}px -${cue.y}px`
                                      : "center",
                                  backgroundRepeat: "no-repeat",
                                  backgroundSize:
                                    cue.x !== undefined ? "auto" : "cover",
                                }}
                              />
                            ) : null}
                          </div>
                        )}

                        <div className="min-w-0 flex-1 space-y-0.5">
                          <div
                            className={cn(
                              "truncate text-xs",
                              active
                                ? cn("font-semibold", ACCENT_TEXT[accent])
                                : "font-medium text-zinc-200"
                            )}
                          >
                            {seg.title}
                          </div>
                          <div className="font-mono text-[10px] tabular-nums text-zinc-500">
                            {formatTime(seg.start)}
                          </div>
                        </div>

                        {active && (
                          <CheckIcon
                            className={cn("shrink-0 mr-1", ACCENT_TEXT[accent])}
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Direct CC Toggle */}
          {hasSubtitles && (
            <button
              type="button"
              onClick={handleToggleCaptions}
              aria-label={isSubtitleActive ? "Disable captions" : "Enable captions"}
              aria-pressed={isSubtitleActive}
              className={cn(
                CONTROL_BTN_BASE,
                "relative",
                isSubtitleActive && ACCENT_TEXT[accent]
              )}
            >
              <CaptionsIcon />
              {isSubtitleActive && (
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute bottom-1 left-1/2 h-[2.5px] w-4 -translate-x-1/2 rounded-full",
                    ACCENT_BG[accent]
                  )}
                />
              )}
            </button>
          )}

          {/* Direct Screenshot / Frame Capture */}
          {enableScreenshot && (
            <button
              type="button"
              onClick={onScreenshot}
              aria-label="Screenshot current frame"
              title="Screenshot frame"
              className={CONTROL_BTN_BASE}
            >
              <CameraIcon />
            </button>
          )}

          {/* Direct Picture-in-Picture Toggle */}
          <button
            type="button"
            onClick={onPipToggle}
            aria-label={isPiP ? "Exit Picture-in-Picture" : "Picture-in-Picture"}
            aria-pressed={isPiP}
            className={cn(
              CONTROL_BTN_BASE,
              isPiP && ACCENT_TEXT[accent]
            )}
          >
            <PipIcon />
          </button>

          {/* Clean Categorized Settings Menu */}
          <div ref={menuRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setMenuOpen((o) => !o);
                setChaptersOpen(false);
              }}
              aria-label="Player settings"
              aria-expanded={menuOpen}
              aria-haspopup="menu"
              className={cn(
                CONTROL_BTN_BASE,
                menuOpen && "bg-white/15 text-white"
              )}
            >
              <SettingsIcon
                className={cn(
                  "transition-transform duration-200",
                  menuOpen && "rotate-45"
                )}
              />
            </button>

            {menuOpen && (
              <div
                role="menu"
                className="absolute bottom-full right-0 z-30 mb-2 w-60 overflow-hidden rounded-lg border border-zinc-800/90 bg-zinc-950/95 p-1.5 shadow-2xl backdrop-blur-xl"
              >
                {menuView === "main" && (
                  <div className="space-y-0.5">
                    {/* Speed */}
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => setMenuView("speed")}
                      className="flex h-9 w-full items-center justify-between rounded-md px-2.5 text-xs font-medium text-zinc-200 hover:bg-white/[0.07] transition-colors cursor-pointer"
                    >
                      <span>Speed</span>
                      <span className="inline-flex items-center gap-1 font-mono text-[11px] text-zinc-400">
                        <span>{playbackRate === 1 ? "Normal" : `${playbackRate}x`}</span>
                        <ChevronRightIcon className="text-zinc-500" />
                      </span>
                    </button>

                    {/* Quality */}
                    {hasQualities && (
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => setMenuView("quality")}
                        className="flex h-9 w-full items-center justify-between rounded-md px-2.5 text-xs font-medium text-zinc-200 hover:bg-white/[0.07] transition-colors cursor-pointer"
                      >
                        <span>Quality</span>
                        <span className="inline-flex items-center gap-1 font-mono text-[11px] text-zinc-400">
                          <span>{quality ?? qualities?.[0]}</span>
                          <ChevronRightIcon className="text-zinc-500" />
                        </span>
                      </button>
                    )}

                    {/* Audio */}
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => setMenuView("audio")}
                      className="flex h-9 w-full items-center justify-between rounded-md px-2.5 text-xs font-medium text-zinc-200 hover:bg-white/[0.07] transition-colors cursor-pointer"
                    >
                      <span>Audio</span>
                      <span className="inline-flex items-center gap-1 font-mono text-[11px] text-zinc-400">
                        <span className="max-w-[100px] truncate">{activeAudioLabel}</span>
                        <ChevronRightIcon className="text-zinc-500" />
                      </span>
                    </button>

                    {/* Captions */}
                    {hasSubtitles && (
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => setMenuView("captions")}
                        className="flex h-9 w-full items-center justify-between rounded-md px-2.5 text-xs font-medium text-zinc-200 hover:bg-white/[0.07] transition-colors cursor-pointer"
                      >
                        <span>Captions</span>
                        <span className="inline-flex items-center gap-1 font-mono text-[11px] text-zinc-400">
                          <span className={cn(isSubtitleActive && ACCENT_TEXT[accent])}>
                            {activeSubtitleLabel}
                          </span>
                          <ChevronRightIcon className="text-zinc-500" />
                        </span>
                      </button>
                    )}

                    <div className="my-1 border-t border-zinc-800/80" />

                    {/* Loop Toggle */}
                    <button
                      type="button"
                      role="menuitemcheckbox"
                      aria-checked={loop}
                      onClick={() => onLoopChange(!loop)}
                      className="flex h-9 w-full items-center justify-between rounded-md px-2.5 text-xs font-medium text-zinc-200 hover:bg-white/[0.07] transition-colors cursor-pointer"
                    >
                      <span>Loop</span>
                      <span
                        className={cn(
                          "inline-flex h-4 w-7 items-center rounded-full p-0.5 transition-colors",
                          loop ? ACCENT_BG[accent] : "bg-zinc-800"
                        )}
                      >
                        <span
                          className={cn(
                            "h-3 w-3 rounded-full bg-white shadow transition-transform",
                            loop ? "translate-x-3" : "translate-x-0"
                          )}
                        />
                      </span>
                    </button>
                  </div>
                )}

                {menuView === "speed" && (
                  <div className="space-y-0.5">
                    <button
                      type="button"
                      onClick={() => setMenuView("main")}
                      className="flex h-8 w-full items-center gap-1.5 border-b border-zinc-800/80 px-2 pb-1 mb-1 text-xs font-semibold text-zinc-200 hover:text-white cursor-pointer"
                    >
                      <ChevronLeftIcon className="text-zinc-400" />
                      <span>Speed</span>
                    </button>
                    {PLAYBACK_RATES.map((rate) => {
                      const active = playbackRate === rate;
                      return (
                        <button
                          key={rate}
                          type="button"
                          role="menuitemradio"
                          aria-checked={active}
                          onClick={() => {
                            onPlaybackRateChange(rate);
                            setMenuView("main");
                          }}
                          className={cn(
                            "flex h-8 w-full items-center justify-between rounded-md px-2.5 text-xs transition-colors cursor-pointer",
                            active
                              ? cn("bg-white/[0.08] font-medium", ACCENT_TEXT[accent])
                              : "text-zinc-300 hover:bg-white/[0.06] hover:text-white"
                          )}
                        >
                          <span>{rate === 1 ? "Normal" : `${rate}x`}</span>
                          {active && <CheckIcon />}
                        </button>
                      );
                    })}
                  </div>
                )}

                {menuView === "quality" && qualities && (
                  <div className="space-y-0.5">
                    <button
                      type="button"
                      onClick={() => setMenuView("main")}
                      className="flex h-8 w-full items-center gap-1.5 border-b border-zinc-800/80 px-2 pb-1 mb-1 text-xs font-semibold text-zinc-200 hover:text-white cursor-pointer"
                    >
                      <ChevronLeftIcon className="text-zinc-400" />
                      <span>Quality</span>
                    </button>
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
                            "flex h-8 w-full items-center justify-between rounded-md px-2.5 font-mono text-xs transition-colors cursor-pointer",
                            active
                              ? cn("bg-white/[0.08] font-medium", ACCENT_TEXT[accent])
                              : "text-zinc-300 hover:bg-white/[0.06] hover:text-white"
                          )}
                        >
                          <span>{q}</span>
                          {active && <CheckIcon />}
                        </button>
                      );
                    })}
                  </div>
                )}

                {menuView === "audio" && (
                  <div className="space-y-0.5">
                    <button
                      type="button"
                      onClick={() => setMenuView("main")}
                      className="flex h-8 w-full items-center gap-1.5 border-b border-zinc-800/80 px-2 pb-1 mb-1 text-xs font-semibold text-zinc-200 hover:text-white cursor-pointer"
                    >
                      <ChevronLeftIcon className="text-zinc-400" />
                      <span>Audio</span>
                    </button>
                    {(hasAudioTracks && audioTracks
                      ? audioTracks
                      : [{ id: "default", label: "Original" }]
                    ).map((track) => {
                      const active = hasAudioTracks
                        ? activeAudioTrack === track.id
                        : true;
                      return (
                        <button
                          key={track.id}
                          type="button"
                          role="menuitemradio"
                          aria-checked={active}
                          onClick={() => {
                            if (hasAudioTracks) onAudioTrackChange?.(track.id);
                            setMenuOpen(false);
                          }}
                          className={cn(
                            "flex h-8 w-full items-center justify-between rounded-md px-2.5 text-xs transition-colors cursor-pointer",
                            active
                              ? cn("bg-white/[0.08] font-medium", ACCENT_TEXT[accent])
                              : "text-zinc-300 hover:bg-white/[0.06] hover:text-white"
                          )}
                        >
                          <span className="truncate">{track.label}</span>
                          {active && <CheckIcon />}
                        </button>
                      );
                    })}
                  </div>
                )}

                {menuView === "captions" && subtitles && (
                  <div className="space-y-0.5">
                    <button
                      type="button"
                      onClick={() => setMenuView("main")}
                      className="flex h-8 w-full items-center gap-1.5 border-b border-zinc-800/80 px-2 pb-1 mb-1 text-xs font-semibold text-zinc-200 hover:text-white cursor-pointer"
                    >
                      <ChevronLeftIcon className="text-zinc-400" />
                      <span>Captions</span>
                    </button>
                    <button
                      type="button"
                      role="menuitemradio"
                      aria-checked={!isSubtitleActive}
                      onClick={() => {
                        onSubtitleChange?.(null);
                        setMenuOpen(false);
                      }}
                      className={cn(
                        "flex h-8 w-full items-center justify-between rounded-md px-2.5 text-xs transition-colors cursor-pointer",
                        !isSubtitleActive
                          ? cn("bg-white/[0.08] font-medium", ACCENT_TEXT[accent])
                          : "text-zinc-300 hover:bg-white/[0.06] hover:text-white"
                      )}
                    >
                      <span>Off</span>
                      {!isSubtitleActive && <CheckIcon />}
                    </button>
                    {subtitles.map((sub) => {
                      const active = activeSubtitle === sub.id;
                      return (
                        <button
                          key={String(sub.id)}
                          type="button"
                          role="menuitemradio"
                          aria-checked={active}
                          onClick={() => {
                            onSubtitleChange?.(sub.id);
                            setMenuOpen(false);
                          }}
                          className={cn(
                            "flex h-8 w-full items-center justify-between rounded-md px-2.5 text-xs transition-colors cursor-pointer",
                            active
                              ? cn("bg-white/[0.08] font-medium", ACCENT_TEXT[accent])
                              : "text-zinc-300 hover:bg-white/[0.06] hover:text-white"
                          )}
                        >
                          <span>{sub.label}</span>
                          {active && <CheckIcon />}
                        </button>
                      );
                    })}

                    <div className="mt-1 border-t border-zinc-800/80 pt-2 px-1.5 pb-0.5 space-y-1.5">
                      <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                        <span>Size</span>
                        <span className="text-zinc-300">
                          {Math.round(captionScale * 100)}%
                        </span>
                      </div>
                      <div className="grid grid-cols-4 gap-1">
                        {CAPTION_SCALES.map((opt) => {
                          const active = captionScale === opt.value;
                          return (
                            <button
                              key={opt.value}
                              type="button"
                              onClick={() => onCaptionScaleChange(opt.value)}
                              className={cn(
                                "rounded py-1 font-mono text-[10px] transition-colors cursor-pointer",
                                active
                                  ? cn("bg-white/[0.1] font-semibold", ACCENT_TEXT[accent])
                                  : "text-zinc-400 hover:bg-white/[0.06] hover:text-white"
                              )}
                            >
                              {opt.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onFullscreenToggle}
            aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
            className={CONTROL_BTN_BASE}
          >
            <FullscreenIcon active={isFullscreen} />
          </button>
        </div>
      </div>
    </div>
  );
}
