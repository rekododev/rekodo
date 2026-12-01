export { createPlayer, MediaEngine } from "./core/engine";
export { getActiveLyricIndex, parseLrc } from "./core/lyrics";
export {
  createMediaSessionBridge,
  type MediaSessionBridge,
  type MediaSessionController,
} from "./core/media-session";
export {
  PlayerPersistence,
  type PersistedPlayerData,
} from "./core/persistence";
export { QueueManager, type QueueSnapshot } from "./core/queue";
export {
  attachKeyboardShortcuts,
  type KeyboardShortcutOptions,
  type ShortcutTarget,
} from "./core/shortcuts";
export { TypedEmitter, type EventListener } from "./emitter";
export type {
  AudioTrackInfo,
  Chapter,
  LoopRange,
  LyricLine,
  MediaEngineOptions,
  MediaKind,
  MediaTrack,
  PersistenceOptions,
  PlaybackStatus,
  PlayerError,
  PlayerErrorCode,
  PlayerEventMap,
  PlayerState,
  PreloadMode,
  QualityLevel,
  RepeatMode,
  RetryOptions,
  StorageLike,
  StreamingAdapter,
  StreamingAdapterContext,
  TextTrackSource,
  TimeRange,
} from "./types";
