export type MediaKind = "audio" | "video";

export type PlaybackStatus =
  | "idle"
  | "loading"
  | "buffering"
  | "playing"
  | "paused"
  | "ended"
  | "error";

export type RepeatMode = "off" | "one" | "all";

export type PreloadMode = "none" | "metadata" | "auto";

export interface TimeRange {
  start: number;
  end: number;
}

export interface Chapter {
  id: string;
  title: string;
  /** Start time in seconds. */
  startTime: number;
  /** Optional end time in seconds (defaults to next chapter's start or track duration). */
  endTime?: number;
  /** Optional thumbnail or artwork URL for this chapter/segment. */
  artwork?: string;
  meta?: Record<string, unknown>;
}

export interface LoopRange {
  /** Loop start time in seconds. */
  start: number;
  /** Loop end time in seconds. */
  end: number;
}

export interface LyricLine {
  id?: string;
  /** Timestamp in seconds for time-synced playback. */
  time?: number;
  /** Primary lyric text. */
  text: string;
  /** Optional secondary translation line. */
  translation?: string;
  /** Optional section marker (e.g. "Verse 1", "Chorus"). */
  section?: string;
}

export interface TextTrackSource {
  id?: string;
  src: string;
  kind?: TextTrackKind;
  label: string;
  srclang?: string;
  default?: boolean;
}

export interface QualityLevel {
  /** Adapter-specific level index (-1 represents auto). */
  id: number;
  label: string;
  bitrate?: number;
  width?: number;
  height?: number;
  codec?: string;
}

export interface AudioTrackInfo {
  id: string;
  label: string;
  language?: string;
  active: boolean;
}

export interface MediaTrack {
  id: string;
  src: string;
  /** Explicit MIME type (e.g. "application/vnd.apple.mpegurl", "application/dash+xml", "audio/flac"). */
  type?: string;
  kind?: MediaKind;
  title?: string;
  artist?: string;
  album?: string;
  artwork?: string;
  poster?: string;
  /** Optional duration hint in seconds before metadata loads. */
  duration?: number;
  format?: string;
  /** Precomputed normalized waveform peaks (0..1). */
  peaks?: number[];
  /** Named chapters or segments within this track. */
  chapters?: Chapter[];
  /** Raw LRC string or pre-parsed lyric lines. */
  lyrics?: string | LyricLine[];
  /** External subtitle/caption VTT tracks (video). */
  textTracks?: TextTrackSource[];
  meta?: Record<string, unknown>;
}

export type PlayerErrorCode =
  | "ABORTED"
  | "NETWORK"
  | "DECODE"
  | "SRC_NOT_SUPPORTED"
  | "AUTOPLAY_BLOCKED"
  | "STREAMING_ERROR"
  | "UNKNOWN";

export interface PlayerError {
  code: PlayerErrorCode;
  message: string;
  recoverable: boolean;
  cause?: unknown;
}

export interface PlayerState {
  status: PlaybackStatus;
  kind: MediaKind;
  isPlaying: boolean;
  isBuffering: boolean;
  isEnded: boolean;
  isReady: boolean;
  currentTime: number;
  duration: number;
  /** Normalized playback progress between 0 and 1. */
  progress: number;
  buffered: TimeRange[];
  /** Furthest buffered fraction between 0 and 1. */
  bufferedProgress: number;
  volume: number;
  muted: boolean;
  playbackRate: number;
  tracks: MediaTrack[];
  currentIndex: number;
  currentTrack: MediaTrack | null;
  repeat: RepeatMode;
  shuffle: boolean;
  chapters: Chapter[];
  currentChapter: Chapter | null;
  currentChapterIndex: number;
  loopRange: LoopRange | null;
  qualities: QualityLevel[];
  /** -1 indicates adaptive/auto quality selection. */
  currentQuality: number;
  audioTracks: AudioTrackInfo[];
  error: PlayerError | null;
}

export interface PlayerEventMap {
  stateChange: PlayerState;
  play: void;
  pause: void;
  ended: void;
  timeUpdate: { currentTime: number; duration: number; progress: number };
  durationChange: number;
  volumeChange: { volume: number; muted: boolean };
  rateChange: number;
  trackChange: { track: MediaTrack | null; index: number };
  queueChange: { tracks: MediaTrack[]; currentIndex: number };
  chapterChange: { chapter: Chapter | null; index: number };
  qualitiesChange: { qualities: QualityLevel[]; currentQuality: number };
  audioTracksChange: AudioTrackInfo[];
  autoplayBlocked: PlayerError;
  error: PlayerError;
  destroy: void;
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export interface PersistenceOptions {
  /** Storage key prefix. Defaults to "rekodo:player". */
  key?: string;
  /** Custom storage backend (defaults to window.localStorage when available). */
  storage?: StorageLike;
  /** Persist volume & muted state. Defaults to true. */
  volume?: boolean;
  /** Persist playback rate. Defaults to true. */
  playbackRate?: boolean;
  /** Persist last played track ID & timestamp. Defaults to false. */
  position?: boolean;
}

export interface RetryOptions {
  /** Maximum retry attempts on recoverable network/streaming errors. Defaults to 2. */
  maxAttempts?: number;
  /** Base backoff delay in ms. Defaults to 1000. */
  delayMs?: number;
}

export interface StreamingAdapterContext {
  onQualitiesChange: (qualities: QualityLevel[], currentQuality: number) => void;
  onAudioTracksChange: (tracks: AudioTrackInfo[]) => void;
  onError: (error: PlayerError) => void;
}

export interface StreamingAdapter {
  readonly name: string;
  canPlay(src: string, type?: string): boolean;
  attach(
    media: HTMLMediaElement,
    src: string,
    context: StreamingAdapterContext
  ): void | Promise<void>;
  detach(media: HTMLMediaElement): void;
  setQuality?(levelId: number): void;
  setAudioTrack?(trackId: string): void;
  destroy?(): void;
}

export interface MediaEngineOptions {
  /** "audio" or "video". Defaults to "audio". */
  kind?: MediaKind;
  /** Existing HTMLAudioElement / HTMLVideoElement to bind to instead of creating one. */
  element?: HTMLMediaElement;
  /** Initial track queue. */
  tracks?: MediaTrack[];
  /** Initial active track index. Defaults to 0 when tracks are provided. */
  initialIndex?: number;
  /** Initial volume (0..1). Defaults to 1. */
  volume?: number;
  /** Initial muted state. Defaults to false. */
  muted?: boolean;
  /** Initial playback rate. Defaults to 1. */
  playbackRate?: number;
  /** Initial repeat mode. Defaults to "off". */
  repeat?: RepeatMode;
  /** Initial shuffle state. Defaults to false. */
  shuffle?: boolean;
  /** HTMLMediaElement preload attribute. Defaults to "metadata". */
  preload?: PreloadMode;
  /** Cross-origin attribute (set "anonymous" when using Web Audio AnalyserNode). */
  crossOrigin?: "" | "anonymous" | "use-credentials" | null;
  /** Auto-play when a track is loaded. Defaults to false. */
  autoPlay?: boolean;
  /** Automatically advance to next track on end. Defaults to true. */
  autoAdvance?: boolean;
  /** Enable OS Media Session API integration. Defaults to true. */
  mediaSession?: boolean;
  /** Optional persistence configuration (true uses default localStorage settings). */
  persist?: boolean | PersistenceOptions;
  /** Recoverable error retry policy. */
  retry?: boolean | RetryOptions;
  /** Streaming adapters (e.g. HLS, DASH) evaluated in order before native fallback. */
  streamingAdapters?: StreamingAdapter[];
}
