import { MediaEngine } from "../core/engine";
import { getActiveLyricIndex, parseLrc } from "../core/lyrics";
import type {
  LyricLine,
  MediaEngineOptions,
  MediaTrack,
  PlayerState,
} from "../types";
import { AudioAnalyser, type AudioAnalyserOptions } from "./analyser";

export interface AudioPlayerOptions
  extends Omit<MediaEngineOptions, "kind"> {
  /** Enable Web Audio API AnalyserNode for frequency/waveform data. Defaults to false. */
  analyser?: boolean | AudioAnalyserOptions;
}

export interface AudioPlayerState extends PlayerState {
  lyrics: LyricLine[];
  activeLyricIndex: number;
  activeLyric: LyricLine | null;
}

/**
 * Headless audio playback engine extending `MediaEngine` with:
 * - Optional Web Audio API `AudioAnalyser` (live EQ bars, frequency & time-domain data)
 * - Automatic LRC lyrics parsing & active line syncing
 */
export class AudioPlayerEngine extends MediaEngine {
  private readonly analyserInstance: AudioAnalyser | null;
  private readonly analyserEnabled: boolean;
  private parsedLyrics: LyricLine[] = [];
  private cachedAudioState: AudioPlayerState | null = null;
  private cachedBaseState: PlayerState | null = null;
  private cachedLyricsRef: LyricLine[] | null = null;

  constructor(options: AudioPlayerOptions = {}) {
    const analyserEnabled = Boolean(options.analyser);
    super({
      ...options,
      kind: "audio",
      // Automatically set crossOrigin="anonymous" when Web Audio analyser is enabled
      // unless the user explicitly specified a value.
      crossOrigin:
        options.crossOrigin !== undefined
          ? options.crossOrigin
          : analyserEnabled
            ? "anonymous"
            : null,
    });

    this.analyserEnabled = analyserEnabled;
    this.analyserInstance = analyserEnabled
      ? new AudioAnalyser(
          typeof options.analyser === "object" ? options.analyser : undefined
        )
      : null;

    this.syncLyricsForTrack(this.state.currentTrack);
  }

  override getState(): AudioPlayerState {
    if (
      this.cachedAudioState &&
      this.cachedBaseState === this.state &&
      this.cachedLyricsRef === this.parsedLyrics
    ) {
      return this.cachedAudioState;
    }

    const activeLyricIndex = getActiveLyricIndex(
      this.parsedLyrics,
      this.state.currentTime
    );
    this.cachedBaseState = this.state;
    this.cachedLyricsRef = this.parsedLyrics;
    this.cachedAudioState = {
      ...this.state,
      lyrics: this.parsedLyrics,
      activeLyricIndex,
      activeLyric:
        activeLyricIndex >= 0 ? this.parsedLyrics[activeLyricIndex] : null,
    };
    return this.cachedAudioState;
  }

  override async play(): Promise<void> {
    if (this.analyserEnabled && this.analyserInstance && this.media) {
      if (!this.analyserInstance.isConnected()) {
        this.analyserInstance.connect(this.media);
      }
      await this.analyserInstance.resume();
    }
    await super.play();
  }

  /** Returns the underlying `AudioAnalyser` (null if `analyser` option was not enabled). */
  getAnalyser(): AudioAnalyser | null {
    return this.analyserInstance;
  }

  /** Convenience helper: returns `barCount` normalized frequency levels (0..1). */
  getFrequencyLevels(barCount = 8): number[] {
    return (
      this.analyserInstance?.getLevels(barCount) ??
      new Array<number>(Math.max(1, barCount)).fill(0)
    );
  }

  /** Convenience helper: returns normalized RMS audio energy (0..1). */
  getEnergy(): number {
    return this.analyserInstance?.getEnergy() ?? 0;
  }

  /** Manually set or override lyrics (raw LRC string or `LyricLine[]`). */
  setLyrics(lyrics: string | LyricLine[] | null): void {
    if (!lyrics) {
      this.parsedLyrics = [];
    } else if (typeof lyrics === "string") {
      this.parsedLyrics = parseLrc(lyrics);
    } else {
      this.parsedLyrics = [...lyrics];
    }
    this.emitter.emit("stateChange", this.getState());
  }

  override destroy(): void {
    this.analyserInstance?.destroy();
    super.destroy();
  }

  protected override async loadTrackInternal(
    track: MediaTrack,
    opts?: { autoPlay?: boolean; startTime?: number }
  ): Promise<void> {
    this.syncLyricsForTrack(track);
    await super.loadTrackInternal(track, opts);
  }

  protected override clearCurrentMedia(): void {
    this.parsedLyrics = [];
    super.clearCurrentMedia();
  }

  private syncLyricsForTrack(track: MediaTrack | null): void {
    if (!track?.lyrics) {
      this.parsedLyrics = [];
      return;
    }
    this.parsedLyrics =
      typeof track.lyrics === "string"
        ? parseLrc(track.lyrics)
        : [...track.lyrics];
  }
}

export function createAudioPlayer(
  options?: AudioPlayerOptions
): AudioPlayerEngine {
  return new AudioPlayerEngine(options);
}
