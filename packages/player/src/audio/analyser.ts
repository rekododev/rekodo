export interface AudioAnalyserOptions {
  /** FFT size (power of 2 between 32 and 32768). Defaults to 256. */
  fftSize?: number;
  /** Smoothing time constant (0..1). Defaults to 0.8. */
  smoothingTimeConstant?: number;
  /** Minimum decibels for frequency scaling. Defaults to -90. */
  minDecibels?: number;
  /** Maximum decibels for frequency scaling. Defaults to -10. */
  maxDecibels?: number;
}

/**
 * Web Audio API analyser bound to an HTMLMediaElement.
 * Exposes frequency data, time-domain waveform samples, and normalized bar levels (0..1)
 * ready to drive `<Equalizer />` or live `<Waveform />` components.
 */
export class AudioAnalyser {
  private context: AudioContext | null = null;
  private source: MediaElementAudioSourceNode | null = null;
  private analyser: AnalyserNode | null = null;
  private freqBuffer: Uint8Array<ArrayBuffer> = new Uint8Array(0);
  private timeBuffer: Uint8Array<ArrayBuffer> = new Uint8Array(0);
  private readonly options: Required<AudioAnalyserOptions>;
  private connectedElement: HTMLMediaElement | null = null;

  constructor(options: AudioAnalyserOptions = {}) {
    this.options = {
      fftSize: options.fftSize ?? 256,
      smoothingTimeConstant: options.smoothingTimeConstant ?? 0.8,
      minDecibels: options.minDecibels ?? -90,
      maxDecibels: options.maxDecibels ?? -10,
    };
  }

  /**
   * Connects the analyser to an HTMLMediaElement.
   * Note: Must be called after a user gesture in browsers that suspend AudioContext,
   * and requires `crossOrigin = "anonymous"` for cross-origin media URLs.
   */
  connect(media: HTMLMediaElement): boolean {
    if (this.connectedElement === media && this.analyser) {
      return true;
    }

    const AudioCtx =
      typeof window !== "undefined"
        ? window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext })
            .webkitAudioContext
        : undefined;

    if (!AudioCtx) return false;

    try {
      const ctx = this.context ?? new AudioCtx();
      this.context = ctx;

      const analyser = ctx.createAnalyser();
      analyser.fftSize = this.options.fftSize;
      analyser.smoothingTimeConstant = this.options.smoothingTimeConstant;
      analyser.minDecibels = this.options.minDecibels;
      analyser.maxDecibels = this.options.maxDecibels;

      const source = ctx.createMediaElementSource(media);
      source.connect(analyser);
      analyser.connect(ctx.destination);

      this.source = source;
      this.analyser = analyser;
      this.connectedElement = media;
      this.freqBuffer = new Uint8Array(analyser.frequencyBinCount);
      this.timeBuffer = new Uint8Array(analyser.fftSize);
      return true;
    } catch {
      return false;
    }
  }

  async resume(): Promise<void> {
    if (this.context && this.context.state === "suspended") {
      try {
        await this.context.resume();
      } catch {
        // Ignore if not triggered by a user gesture yet
      }
    }
  }

  isConnected(): boolean {
    return this.analyser !== null;
  }

  /** Returns raw byte frequency data (0..255). */
  getFrequencyData(): Uint8Array<ArrayBuffer> {
    if (!this.analyser) return this.freqBuffer;
    this.analyser.getByteFrequencyData(this.freqBuffer);
    return this.freqBuffer;
  }

  /** Returns raw byte time-domain waveform samples (0..255, 128 = silence). */
  getTimeDomainData(): Uint8Array<ArrayBuffer> {
    if (!this.analyser) return this.timeBuffer;
    this.analyser.getByteTimeDomainData(this.timeBuffer);
    return this.timeBuffer;
  }

  /**
   * Downsamples the frequency spectrum into `barCount` normalized levels (0..1).
   * Ideal for driving EQ bars and VU meters.
   */
  getLevels(barCount = 8): number[] {
    const count = Math.max(1, barCount);
    if (!this.analyser) {
      return new Array<number>(count).fill(0);
    }

    this.analyser.getByteFrequencyData(this.freqBuffer);
    const binCount = this.freqBuffer.length;
    if (binCount === 0) return new Array<number>(count).fill(0);

    const levels: number[] = new Array<number>(count);
    const binsPerBar = Math.max(1, Math.floor(binCount / count));

    for (let i = 0; i < count; i++) {
      const start = i * binsPerBar;
      const end = i === count - 1 ? binCount : Math.min(binCount, start + binsPerBar);
      let sum = 0;
      for (let j = start; j < end; j++) {
        sum += this.freqBuffer[j];
      }
      const avg = end > start ? sum / (end - start) : 0;
      levels[i] = Number((avg / 255).toFixed(3));
    }

    return levels;
  }

  /** Returns normalized RMS energy level (0..1) from the time-domain signal. */
  getEnergy(): number {
    if (!this.analyser) return 0;
    this.analyser.getByteTimeDomainData(this.timeBuffer);
    let sumSq = 0;
    for (let i = 0; i < this.timeBuffer.length; i++) {
      const v = (this.timeBuffer[i] - 128) / 128;
      sumSq += v * v;
    }
    const rms = Math.sqrt(sumSq / Math.max(1, this.timeBuffer.length));
    return Math.min(1, Number((rms * 2).toFixed(3)));
  }

  destroy(): void {
    try {
      this.source?.disconnect();
      this.analyser?.disconnect();
      void this.context?.close();
    } catch {
      // Ignore cleanup errors
    }
    this.source = null;
    this.analyser = null;
    this.context = null;
    this.connectedElement = null;
  }
}
