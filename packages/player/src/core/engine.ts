import { TypedEmitter } from "../emitter";
import type {
  AudioTrackInfo,
  Chapter,
  LoopRange,
  MediaEngineOptions,
  MediaKind,
  MediaTrack,
  PlayerError,
  PlayerErrorCode,
  PlayerEventMap,
  PlayerState,
  PreloadMode,
  QualityLevel,
  RepeatMode,
  StreamingAdapter,
  TimeRange,
} from "../types";
import { createMediaSessionBridge, type MediaSessionBridge } from "./media-session";
import { PlayerPersistence } from "./persistence";
import { QueueManager } from "./queue";

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function readBuffered(media: HTMLMediaElement | null): TimeRange[] {
  if (!media || !media.buffered) return [];
  const ranges: TimeRange[] = [];
  for (let i = 0; i < media.buffered.length; i++) {
    ranges.push({
      start: media.buffered.start(i),
      end: media.buffered.end(i),
    });
  }
  return ranges;
}

function mapMediaError(mediaError: MediaError | null): PlayerError {
  if (!mediaError) {
    return {
      code: "UNKNOWN",
      message: "Unknown media playback error",
      recoverable: false,
    };
  }

  switch (mediaError.code) {
    case 1:
      return {
        code: "ABORTED",
        message: mediaError.message || "Playback was aborted",
        recoverable: true,
        cause: mediaError,
      };
    case 2:
      return {
        code: "NETWORK",
        message: mediaError.message || "A network error interrupted playback",
        recoverable: true,
        cause: mediaError,
      };
    case 3:
      return {
        code: "DECODE",
        message: mediaError.message || "Media decoding error",
        recoverable: false,
        cause: mediaError,
      };
    case 4:
      return {
        code: "SRC_NOT_SUPPORTED",
        message: mediaError.message || "Media source format is not supported",
        recoverable: false,
        cause: mediaError,
      };
    default:
      return {
        code: "UNKNOWN",
        message: mediaError.message || "Unknown media error",
        recoverable: false,
        cause: mediaError,
      };
  }
}

function resolveChapterIndex(chapters: Chapter[], currentTime: number): number {
  if (chapters.length === 0) return -1;
  let active = -1;
  for (let i = 0; i < chapters.length; i++) {
    const ch = chapters[i];
    if (currentTime >= ch.startTime) {
      if (ch.endTime === undefined || currentTime < ch.endTime) {
        active = i;
      }
    }
  }
  return active;
}

/**
 * Headless, framework-agnostic media playback engine supporting HTML5 Audio & Video,
 * queue management, chapters/segments, A-B loop, streaming adapters (HLS/DASH),
 * Media Session API, persistence, and error recovery.
 */
export class MediaEngine {
  protected readonly emitter = new TypedEmitter<PlayerEventMap>();
  protected readonly queue: QueueManager;
  protected readonly persistence: PlayerPersistence | null;
  protected readonly mediaSession: MediaSessionBridge | null;
  protected readonly streamingAdapters: StreamingAdapter[];
  protected readonly autoAdvance: boolean;
  protected readonly retryMaxAttempts: number;
  protected readonly retryDelayMs: number;
  protected readonly preloadMode: PreloadMode;
  protected readonly crossOrigin: "" | "anonymous" | "use-credentials" | null;

  protected media: HTMLMediaElement | null = null;
  protected ownsElement = false;
  protected activeAdapter: StreamingAdapter | null = null;
  protected loadSeq = 0;
  protected boundMediaListeners: Array<[string, EventListener]> = [];
  protected retryAttempts = 0;
  protected retryTimer: ReturnType<typeof setTimeout> | null = null;
  protected destroyed = false;

  protected state: PlayerState;

  constructor(options: MediaEngineOptions = {}) {
    const kind: MediaKind = options.kind ?? "audio";
    this.autoAdvance = options.autoAdvance ?? true;
    this.preloadMode = options.preload ?? "metadata";
    this.crossOrigin = options.crossOrigin ?? null;
    this.streamingAdapters = options.streamingAdapters ?? [];

    if (options.retry === false) {
      this.retryMaxAttempts = 0;
      this.retryDelayMs = 1000;
    } else if (typeof options.retry === "object") {
      this.retryMaxAttempts = options.retry.maxAttempts ?? 2;
      this.retryDelayMs = options.retry.delayMs ?? 1000;
    } else {
      this.retryMaxAttempts = 2;
      this.retryDelayMs = 1000;
    }

    this.persistence = options.persist
      ? new PlayerPersistence(options.persist)
      : null;
    const saved = this.persistence ? this.persistence.load() : {};

    this.queue = new QueueManager({
      tracks: options.tracks,
      initialIndex: options.initialIndex,
      repeat: options.repeat ?? "off",
      shuffle: options.shuffle ?? false,
    });

    const initialVolume = clamp(
      saved.volume ?? options.volume ?? 1,
      0,
      1
    );
    const initialMuted = saved.muted ?? options.muted ?? false;
    const initialRate = clamp(
      saved.playbackRate ?? options.playbackRate ?? 1,
      0.25,
      4
    );

    const qSnap = this.queue.getSnapshot();
    const initialChapters = qSnap.currentTrack?.chapters ?? [];

    this.state = {
      status: "idle",
      kind,
      isPlaying: false,
      isBuffering: false,
      isEnded: false,
      isReady: false,
      currentTime: 0,
      duration: qSnap.currentTrack?.duration ?? 0,
      progress: 0,
      buffered: [],
      bufferedProgress: 0,
      volume: initialVolume,
      muted: initialMuted,
      playbackRate: initialRate,
      tracks: qSnap.tracks,
      currentIndex: qSnap.currentIndex,
      currentTrack: qSnap.currentTrack,
      repeat: qSnap.repeat,
      shuffle: qSnap.shuffle,
      chapters: initialChapters,
      currentChapter: null,
      currentChapterIndex: -1,
      loopRange: null,
      qualities: [],
      currentQuality: -1,
      audioTracks: [],
      error: null,
    };

    this.mediaSession =
      options.mediaSession !== false
        ? createMediaSessionBridge({
            play: () => this.play(),
            pause: () => this.pause(),
            seek: (t) => this.seek(t),
            seekBy: (d) => this.seekBy(d),
            next: () => this.next(),
            prev: () => this.prev(),
            stop: () => this.stop(),
          })
        : null;

    // Bind provided element or create detached audio element in browser environments
    const initialTrack = qSnap.currentTrack;
    if (options.element) {
      this.attachElement(options.element, false, { skipLoad: Boolean(initialTrack) });
    } else if (kind === "audio" && typeof document !== "undefined") {
      const audioEl = document.createElement("audio");
      this.attachElement(audioEl, true, { skipLoad: Boolean(initialTrack) });
    }

    if (initialTrack) {
      const resumeTime =
        this.persistence?.savePosition &&
        saved.trackId === initialTrack.id &&
        typeof saved.currentTime === "number"
          ? saved.currentTime
          : 0;
      void this.loadTrackInternal(initialTrack, {
        autoPlay: options.autoPlay ?? false,
        startTime: resumeTime,
      });
    }
  }

  // ---------------------------------------------------------------------------
  // Subscriptions & State
  // ---------------------------------------------------------------------------

  getState(): PlayerState {
    return this.state;
  }

  getElement(): HTMLMediaElement | null {
    return this.media;
  }

  subscribe(listener: (state: PlayerState) => void): () => void {
    return this.emitter.on("stateChange", listener);
  }

  on<K extends keyof PlayerEventMap>(
    event: K,
    listener: (payload: PlayerEventMap[K]) => void
  ): () => void {
    return this.emitter.on(event, listener);
  }

  once<K extends keyof PlayerEventMap>(
    event: K,
    listener: (payload: PlayerEventMap[K]) => void
  ): () => void {
    return this.emitter.once(event, listener);
  }

  off<K extends keyof PlayerEventMap>(
    event: K,
    listener: (payload: PlayerEventMap[K]) => void
  ): void {
    this.emitter.off(event, listener);
  }

  // ---------------------------------------------------------------------------
  // Element Lifecycle
  // ---------------------------------------------------------------------------

  attachElement(
    element: HTMLMediaElement,
    takeOwnership = false,
    opts?: { skipLoad?: boolean }
  ): void {
    if (this.destroyed) return;
    if (this.media === element) return;

    this.detachElement();

    this.media = element;
    this.ownsElement = takeOwnership;

    element.preload = this.preloadMode;
    if (this.crossOrigin !== null) {
      element.crossOrigin = this.crossOrigin;
    }
    element.volume = this.state.volume;
    element.muted = this.state.muted;
    element.playbackRate = this.state.playbackRate;

    this.bindMediaEvents(element);

    if (!opts?.skipLoad && this.state.currentTrack) {
      void this.loadTrackInternal(this.state.currentTrack, {
        autoPlay: this.state.isPlaying,
        startTime: this.state.currentTime,
      });
    }
  }

  detachElement(): void {
    if (!this.media) return;

    this.detachActiveAdapter();
    for (const [eventName, handler] of this.boundMediaListeners) {
      this.media.removeEventListener(eventName, handler);
    }
    this.boundMediaListeners = [];

    if (this.ownsElement) {
      this.media.pause();
      this.media.removeAttribute("src");
      this.media.load();
    }

    this.media = null;
    this.ownsElement = false;
  }

  // ---------------------------------------------------------------------------
  // Transport Controls
  // ---------------------------------------------------------------------------

  async play(): Promise<void> {
    if (this.destroyed) return;
    if (!this.media) {
      if (this.state.kind === "audio" && typeof document !== "undefined") {
        this.attachElement(document.createElement("audio"), true);
      } else {
        return;
      }
    }

    if (!this.media) return;

    try {
      await this.media.play();
    } catch (err) {
      const name = (err as Error)?.name;
      if (name === "NotAllowedError") {
        const playerErr: PlayerError = {
          code: "AUTOPLAY_BLOCKED",
          message: "Playback was blocked by browser autoplay policy",
          recoverable: true,
          cause: err,
        };
        this.updateState({ status: "paused", isPlaying: false, error: playerErr });
        this.emitter.emit("autoplayBlocked", playerErr);
        return;
      }
      if (name === "AbortError") {
        return;
      }
      const playerErr: PlayerError = {
        code: "UNKNOWN",
        message: (err as Error)?.message || "Failed to start playback",
        recoverable: false,
        cause: err,
      };
      this.updateState({ status: "error", isPlaying: false, error: playerErr });
      this.emitter.emit("error", playerErr);
    }
  }

  pause(): void {
    if (this.destroyed || !this.media) return;
    this.media.pause();
  }

  async toggle(): Promise<void> {
    const currentlyPlaying = this.media
      ? !this.media.paused && !this.media.ended
      : this.state.isPlaying;
    if (currentlyPlaying) {
      this.pause();
    } else {
      await this.play();
    }
  }

  stop(): void {
    if (this.destroyed) return;
    this.clearRetryTimer();
    if (this.media) {
      this.media.pause();
      this.media.currentTime = 0;
    }
    this.updateState({
      status: "paused",
      isPlaying: false,
      isBuffering: false,
      isEnded: false,
      currentTime: 0,
      progress: 0,
    });
    this.mediaSession?.updatePlaybackState("none");
  }

  seek(timeSeconds: number): void {
    if (this.destroyed) return;
    const duration = this.state.duration;
    const clamped =
      duration > 0 ? clamp(timeSeconds, 0, duration) : Math.max(0, timeSeconds);

    if (this.media) {
      try {
        this.media.currentTime = clamped;
      } catch {
        // Element may not be seekable yet
      }
    }

    const progress = duration > 0 ? clamp(clamped / duration, 0, 1) : 0;
    this.updateTimeAndChapter(clamped, duration, progress);
  }

  seekBy(deltaSeconds: number): void {
    this.seek(this.state.currentTime + deltaSeconds);
  }

  seekProgress(progress: number): void {
    const duration = this.state.duration;
    if (duration <= 0) return;
    this.seek(clamp(progress, 0, 1) * duration);
  }

  // ---------------------------------------------------------------------------
  // Volume & Playback Rate
  // ---------------------------------------------------------------------------

  setVolume(volume: number): void {
    const next = clamp(volume, 0, 1);
    if (this.media) {
      this.media.volume = next;
      if (next > 0 && this.media.muted) {
        this.media.muted = false;
      }
    }
    const nextMuted = next > 0 ? false : this.state.muted;
    this.updateState({ volume: next, muted: nextMuted });
    this.persistence?.save({ volume: next, muted: nextMuted });
    this.emitter.emit("volumeChange", { volume: next, muted: nextMuted });
  }

  setMuted(muted: boolean): void {
    if (this.media) {
      this.media.muted = muted;
    }
    this.updateState({ muted });
    this.persistence?.save({ muted });
    this.emitter.emit("volumeChange", { volume: this.state.volume, muted });
  }

  toggleMute(): void {
    this.setMuted(!this.state.muted);
  }

  setPlaybackRate(rate: number): void {
    const next = clamp(rate, 0.25, 4);
    if (this.media) {
      this.media.playbackRate = next;
    }
    this.updateState({ playbackRate: next });
    this.persistence?.save({ playbackRate: next });
    this.emitter.emit("rateChange", next);
    this.syncMediaSessionPosition();
  }

  // ---------------------------------------------------------------------------
  // Queue & Track Loading
  // ---------------------------------------------------------------------------

  async load(track: MediaTrack, autoPlay = false): Promise<void> {
    this.queue.setTracks([track], 0);
    this.syncQueueState();
    await this.loadTrackInternal(track, { autoPlay });
  }

  async setTracks(
    tracks: MediaTrack[],
    startIndex = 0,
    autoPlay = false
  ): Promise<void> {
    const active = this.queue.setTracks(tracks, startIndex);
    this.syncQueueState();
    if (active) {
      await this.loadTrackInternal(active, { autoPlay });
    } else {
      this.clearCurrentMedia();
    }
  }

  addTracks(tracks: MediaTrack | MediaTrack[], index?: number): void {
    const prevTrack = this.state.currentTrack;
    this.queue.add(tracks, index);
    this.syncQueueState();
    if (!prevTrack && this.state.currentTrack) {
      void this.loadTrackInternal(this.state.currentTrack, { autoPlay: false });
    }
  }

  removeTrack(idOrIndex: string | number): void {
    const { removed, activeChanged } = this.queue.remove(idOrIndex);
    if (!removed) return;
    this.syncQueueState();
    if (activeChanged) {
      if (this.state.currentTrack) {
        void this.loadTrackInternal(this.state.currentTrack, {
          autoPlay: this.state.isPlaying,
        });
      } else {
        this.clearCurrentMedia();
      }
    }
  }

  moveTrack(fromIndex: number, toIndex: number): void {
    this.queue.move(fromIndex, toIndex);
    this.syncQueueState();
  }

  clearQueue(): void {
    this.queue.clear();
    this.syncQueueState();
    this.clearCurrentMedia();
  }

  async select(idOrIndex: string | number, autoPlay = true): Promise<void> {
    const track = this.queue.select(idOrIndex);
    if (!track) return;
    this.syncQueueState();
    await this.loadTrackInternal(track, { autoPlay });
  }

  async next(autoPlay = true): Promise<void> {
    const track = this.queue.next(true);
    this.syncQueueState();
    if (track) {
      await this.loadTrackInternal(track, { autoPlay });
    }
  }

  async prev(autoPlay = true, restartThresholdSeconds = 3): Promise<void> {
    if (this.state.currentTime > restartThresholdSeconds) {
      this.seek(0);
      if (autoPlay && !this.state.isPlaying) {
        await this.play();
      }
      return;
    }

    const track = this.queue.prev();
    this.syncQueueState();
    if (track) {
      await this.loadTrackInternal(track, { autoPlay });
    } else {
      this.seek(0);
    }
  }

  setRepeat(mode: RepeatMode): void {
    this.queue.setRepeat(mode);
    this.updateState({ repeat: mode });
  }

  cycleRepeat(): RepeatMode {
    const mode = this.queue.cycleRepeat();
    this.updateState({ repeat: mode });
    return mode;
  }

  setShuffle(enabled: boolean): void {
    this.queue.setShuffle(enabled);
    this.updateState({ shuffle: enabled });
  }

  toggleShuffle(): boolean {
    const enabled = this.queue.toggleShuffle();
    this.updateState({ shuffle: enabled });
    return enabled;
  }

  // ---------------------------------------------------------------------------
  // Chapters / Segments & A-B Loop
  // ---------------------------------------------------------------------------

  setChapters(chapters: Chapter[]): void {
    const sorted = [...chapters].sort((a, b) => a.startTime - b.startTime);
    const idx = resolveChapterIndex(sorted, this.state.currentTime);
    const chapter = idx >= 0 ? sorted[idx] : null;
    this.updateState({
      chapters: sorted,
      currentChapterIndex: idx,
      currentChapter: chapter,
    });
    this.emitter.emit("chapterChange", { chapter, index: idx });
  }

  seekToChapter(idOrIndex: string | number): void {
    const idx =
      typeof idOrIndex === "number"
        ? idOrIndex
        : this.state.chapters.findIndex((c) => c.id === idOrIndex);
    if (idx < 0 || idx >= this.state.chapters.length) return;
    this.seek(this.state.chapters[idx].startTime);
  }

  nextChapter(): void {
    const nextIdx = this.state.currentChapterIndex + 1;
    if (nextIdx >= 0 && nextIdx < this.state.chapters.length) {
      this.seekToChapter(nextIdx);
    }
  }

  prevChapter(): void {
    const prevIdx = this.state.currentChapterIndex - 1;
    if (prevIdx >= 0) {
      this.seekToChapter(prevIdx);
    } else if (this.state.chapters.length > 0) {
      this.seekToChapter(0);
    }
  }

  setLoopRange(range: LoopRange | null): void {
    if (!range) {
      this.updateState({ loopRange: null });
      return;
    }
    const start = Math.max(0, Math.min(range.start, range.end));
    const end = Math.max(range.start, range.end);
    if (end - start < 0.05) {
      this.updateState({ loopRange: null });
      return;
    }
    this.updateState({ loopRange: { start, end } });
    if (this.state.currentTime < start || this.state.currentTime > end) {
      this.seek(start);
    }
  }

  clearLoopRange(): void {
    this.setLoopRange(null);
  }

  // ---------------------------------------------------------------------------
  // Streaming Quality & Multi-Audio Tracks
  // ---------------------------------------------------------------------------

  setQuality(levelId: number): void {
    if (!this.activeAdapter?.setQuality) return;
    this.activeAdapter.setQuality(levelId);
    this.updateState({ currentQuality: levelId });
    this.emitter.emit("qualitiesChange", {
      qualities: this.state.qualities,
      currentQuality: levelId,
    });
  }

  setAudioTrack(trackId: string): void {
    if (!this.activeAdapter?.setAudioTrack) return;
    this.activeAdapter.setAudioTrack(trackId);
  }

  // ---------------------------------------------------------------------------
  // Cleanup
  // ---------------------------------------------------------------------------

  destroy(): void {
    if (this.destroyed) return;
    this.destroyed = true;
    this.clearRetryTimer();
    this.detachElement();
    for (const adapter of this.streamingAdapters) {
      adapter.destroy?.();
    }
    this.mediaSession?.detach();
    this.emitter.emit("destroy");
    this.emitter.removeAllListeners();
  }

  // ---------------------------------------------------------------------------
  // Internal Helpers
  // ---------------------------------------------------------------------------

  protected updateState(patch: Partial<PlayerState>): void {
    this.state = { ...this.state, ...patch };
    this.emitter.emit("stateChange", this.state);
  }

  protected syncQueueState(): void {
    const snap = this.queue.getSnapshot();
    this.updateState({
      tracks: snap.tracks,
      currentIndex: snap.currentIndex,
      currentTrack: snap.currentTrack,
      repeat: snap.repeat,
      shuffle: snap.shuffle,
    });
    this.emitter.emit("queueChange", {
      tracks: snap.tracks,
      currentIndex: snap.currentIndex,
    });
  }

  protected clearCurrentMedia(): void {
    this.clearRetryTimer();
    this.detachActiveAdapter();
    if (this.media) {
      this.media.pause();
      this.media.removeAttribute("src");
      this.media.load();
    }
    this.updateState({
      status: "idle",
      isPlaying: false,
      isBuffering: false,
      isEnded: false,
      isReady: false,
      currentTime: 0,
      duration: 0,
      progress: 0,
      buffered: [],
      bufferedProgress: 0,
      chapters: [],
      currentChapter: null,
      currentChapterIndex: -1,
      loopRange: null,
      qualities: [],
      currentQuality: -1,
      audioTracks: [],
      error: null,
    });
    this.mediaSession?.updateMetadata(null);
    this.mediaSession?.updatePlaybackState("none");
    this.emitter.emit("trackChange", { track: null, index: -1 });
  }

  protected async loadTrackInternal(
    track: MediaTrack,
    opts: { autoPlay?: boolean; startTime?: number } = {}
  ): Promise<void> {
    if (this.destroyed) return;
    this.clearRetryTimer();
    this.retryAttempts = 0;

    const chapters = track.chapters
      ? [...track.chapters].sort((a, b) => a.startTime - b.startTime)
      : [];
    const startTime = opts.startTime ?? 0;
    const chapterIdx = resolveChapterIndex(chapters, startTime);

    this.updateState({
      status: "loading",
      isPlaying: false,
      isBuffering: true,
      isEnded: false,
      isReady: false,
      currentTime: startTime,
      duration: track.duration ?? 0,
      progress:
        track.duration && track.duration > 0
          ? clamp(startTime / track.duration, 0, 1)
          : 0,
      buffered: [],
      bufferedProgress: 0,
      chapters,
      currentChapterIndex: chapterIdx,
      currentChapter: chapterIdx >= 0 ? chapters[chapterIdx] : null,
      loopRange: null,
      qualities: [],
      currentQuality: -1,
      audioTracks: [],
      error: null,
    });

    this.mediaSession?.updateMetadata(track);
    this.emitter.emit("trackChange", {
      track,
      index: this.state.currentIndex,
    });

    if (!this.media) return;

    const seq = ++this.loadSeq;
    const media = this.media;

    this.detachActiveAdapter();

    // Cleanly reset media element when switching between MSE adapters (HLS/DASH) and native sources
    media.pause();
    if ("srcObject" in media && media.srcObject) {
      media.srcObject = null;
    }
    media.removeAttribute("src");
    media.load();

    const matchedAdapter = this.streamingAdapters.find((a) =>
      a.canPlay(track.src, track.type)
    );

    if (matchedAdapter) {
      this.activeAdapter = matchedAdapter;
      await matchedAdapter.attach(media, track.src, {
        onQualitiesChange: (qualities: QualityLevel[], currentQuality: number) => {
          if (this.loadSeq !== seq) return;
          this.updateState({ qualities, currentQuality });
          this.emitter.emit("qualitiesChange", { qualities, currentQuality });
        },
        onAudioTracksChange: (audioTracks: AudioTrackInfo[]) => {
          if (this.loadSeq !== seq) return;
          this.updateState({ audioTracks });
          this.emitter.emit("audioTracksChange", audioTracks);
        },
        onError: (err: PlayerError) => {
          if (this.loadSeq !== seq) return;
          this.handlePlaybackError(err);
        },
      });
      if (this.destroyed || this.loadSeq !== seq || this.media !== media) {
        matchedAdapter.detach(media);
        return;
      }
    } else {
      media.src = track.src;
      media.load();
    }

    if (startTime > 0) {
      try {
        media.currentTime = startTime;
      } catch {
        // Will apply once metadata loads if needed
      }
    }

    if (opts.autoPlay) {
      await this.play();
    }
  }

  protected detachActiveAdapter(): void {
    if (this.activeAdapter && this.media) {
      this.activeAdapter.detach(this.media);
    }
    this.activeAdapter = null;
  }

  protected bindMediaEvents(el: HTMLMediaElement): void {
    const on = (name: string, fn: EventListener) => {
      el.addEventListener(name, fn);
      this.boundMediaListeners.push([name, fn]);
    };

    on("loadstart", () => {
      this.updateState({ status: "loading", isBuffering: true, error: null });
    });

    on("loadedmetadata", () => {
      const duration = Number.isFinite(el.duration) ? el.duration : 0;
      const progress =
        duration > 0 ? clamp(el.currentTime / duration, 0, 1) : 0;
      this.updateState({
        duration,
        progress,
        isReady: true,
      });
      this.emitter.emit("durationChange", duration);
      this.syncMediaSessionPosition();
    });

    on("durationchange", () => {
      const duration = Number.isFinite(el.duration) ? el.duration : 0;
      const progress =
        duration > 0 ? clamp(el.currentTime / duration, 0, 1) : 0;
      this.updateState({ duration, progress });
      this.emitter.emit("durationChange", duration);
    });

    on("canplay", () => {
      this.updateState({
        isReady: true,
        isBuffering: false,
        status: el.paused ? "paused" : "playing",
      });
    });

    on("waiting", () => {
      this.updateState({ status: "buffering", isBuffering: true });
    });

    on("playing", () => {
      this.retryAttempts = 0;
      this.updateState({
        status: "playing",
        isPlaying: true,
        isBuffering: false,
        isEnded: false,
        error: null,
      });
      this.mediaSession?.updatePlaybackState("playing");
      this.syncMediaSessionPosition();
      this.emitter.emit("play");
    });

    on("pause", () => {
      if (this.state.isEnded) return;
      this.updateState({
        status: "paused",
        isPlaying: false,
        isBuffering: false,
      });
      this.mediaSession?.updatePlaybackState("paused");
      this.emitter.emit("pause");
    });

    on("timeupdate", () => {
      const currentTime = el.currentTime || 0;
      const duration = Number.isFinite(el.duration)
        ? el.duration
        : this.state.duration;

      // Enforce A-B loop range
      const loop = this.state.loopRange;
      if (loop && currentTime >= loop.end) {
        el.currentTime = loop.start;
        return;
      }

      const progress = duration > 0 ? clamp(currentTime / duration, 0, 1) : 0;
      this.updateTimeAndChapter(currentTime, duration, progress);

      if (this.persistence?.savePosition && this.state.currentTrack) {
        this.persistence.save({
          trackId: this.state.currentTrack.id,
          currentTime,
        });
      }
    });

    on("progress", () => {
      const buffered = readBuffered(el);
      const duration = Number.isFinite(el.duration)
        ? el.duration
        : this.state.duration;
      const maxEnd =
        buffered.length > 0 ? buffered[buffered.length - 1].end : 0;
      const bufferedProgress =
        duration > 0 ? clamp(maxEnd / duration, 0, 1) : 0;
      this.updateState({ buffered, bufferedProgress });
    });

    on("volumechange", () => {
      const volume = clamp(el.volume, 0, 1);
      const muted = el.muted;
      if (volume !== this.state.volume || muted !== this.state.muted) {
        this.updateState({ volume, muted });
        this.emitter.emit("volumeChange", { volume, muted });
      }
    });

    on("ratechange", () => {
      const rate = el.playbackRate;
      if (rate !== this.state.playbackRate) {
        this.updateState({ playbackRate: rate });
        this.emitter.emit("rateChange", rate);
        this.syncMediaSessionPosition();
      }
    });

    on("ended", () => {
      this.updateState({
        status: "ended",
        isPlaying: false,
        isBuffering: false,
        isEnded: true,
        progress: 1,
      });
      this.mediaSession?.updatePlaybackState("paused");
      this.emitter.emit("ended");

      if (this.autoAdvance) {
        const nextTrack = this.queue.next(false);
        this.syncQueueState();
        if (nextTrack) {
          void this.loadTrackInternal(nextTrack, { autoPlay: true });
        }
      }
    });

    on("error", () => {
      const err = mapMediaError(el.error);
      this.handlePlaybackError(err);
    });
  }

  protected updateTimeAndChapter(
    currentTime: number,
    duration: number,
    progress: number
  ): void {
    const prevChapterIdx = this.state.currentChapterIndex;
    const nextChapterIdx = resolveChapterIndex(this.state.chapters, currentTime);
    const nextChapter =
      nextChapterIdx >= 0 ? this.state.chapters[nextChapterIdx] : null;

    this.updateState({
      currentTime,
      duration,
      progress,
      currentChapterIndex: nextChapterIdx,
      currentChapter: nextChapter,
    });

    this.emitter.emit("timeUpdate", { currentTime, duration, progress });

    if (nextChapterIdx !== prevChapterIdx) {
      this.emitter.emit("chapterChange", {
        chapter: nextChapter,
        index: nextChapterIdx,
      });
    }
  }

  protected handlePlaybackError(error: PlayerError): void {
    if (
      error.recoverable &&
      this.retryAttempts < this.retryMaxAttempts &&
      this.state.currentTrack
    ) {
      this.retryAttempts += 1;
      const delay = this.retryDelayMs * this.retryAttempts;
      const track = this.state.currentTrack;
      const resumeAt = this.state.currentTime;
      const shouldPlay = this.state.isPlaying;

      this.updateState({ status: "buffering", isBuffering: true, error });
      this.clearRetryTimer();
      this.retryTimer = setTimeout(() => {
        if (!this.destroyed) {
          void this.loadTrackInternal(track, {
            autoPlay: shouldPlay,
            startTime: resumeAt,
          });
        }
      }, delay);
      return;
    }

    this.updateState({
      status: "error",
      isPlaying: false,
      isBuffering: false,
      error,
    });
    this.emitter.emit("error", error);
  }

  protected clearRetryTimer(): void {
    if (this.retryTimer !== null) {
      clearTimeout(this.retryTimer);
      this.retryTimer = null;
    }
  }

  protected syncMediaSessionPosition(): void {
    this.mediaSession?.updatePositionState({
      duration: this.state.duration,
      playbackRate: this.state.playbackRate,
      position: this.state.currentTime,
    });
  }
}

export function createPlayer(options?: MediaEngineOptions): MediaEngine {
  return new MediaEngine(options);
}
