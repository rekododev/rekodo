import type { MediaTrack, RepeatMode } from "../types";

export interface QueueSnapshot {
  tracks: MediaTrack[];
  currentIndex: number;
  currentTrack: MediaTrack | null;
  repeat: RepeatMode;
  shuffle: boolean;
}

export class QueueManager {
  private tracks: MediaTrack[] = [];
  private currentIndex = -1;
  private repeat: RepeatMode = "off";
  private shuffle = false;
  private shuffleOrder: number[] = [];

  constructor(options?: {
    tracks?: MediaTrack[];
    initialIndex?: number;
    repeat?: RepeatMode;
    shuffle?: boolean;
  }) {
    this.repeat = options?.repeat ?? "off";
    this.shuffle = options?.shuffle ?? false;
    if (options?.tracks && options.tracks.length > 0) {
      this.tracks = [...options.tracks];
      const idx = options.initialIndex ?? 0;
      this.currentIndex = clampIndex(idx, this.tracks.length);
      if (this.shuffle) {
        this.rebuildShuffleOrder(this.currentIndex);
      }
    }
  }

  getSnapshot(): QueueSnapshot {
    return {
      tracks: [...this.tracks],
      currentIndex: this.currentIndex,
      currentTrack:
        this.currentIndex >= 0 && this.currentIndex < this.tracks.length
          ? this.tracks[this.currentIndex]
          : null,
      repeat: this.repeat,
      shuffle: this.shuffle,
    };
  }

  setTracks(tracks: MediaTrack[], startIndex = 0): MediaTrack | null {
    this.tracks = [...tracks];
    if (this.tracks.length === 0) {
      this.currentIndex = -1;
      this.shuffleOrder = [];
      return null;
    }
    this.currentIndex = clampIndex(startIndex, this.tracks.length);
    if (this.shuffle) {
      this.rebuildShuffleOrder(this.currentIndex);
    }
    return this.tracks[this.currentIndex];
  }

  add(track: MediaTrack | MediaTrack[], index?: number): void {
    const items = Array.isArray(track) ? track : [track];
    if (items.length === 0) return;

    const wasEmpty = this.tracks.length === 0;
    if (index === undefined || index >= this.tracks.length) {
      this.tracks.push(...items);
    } else {
      const insertAt = Math.max(0, index);
      this.tracks.splice(insertAt, 0, ...items);
      if (this.currentIndex >= insertAt) {
        this.currentIndex += items.length;
      }
    }

    if (wasEmpty) {
      this.currentIndex = 0;
    }

    if (this.shuffle) {
      this.rebuildShuffleOrder(this.currentIndex);
    }
  }

  remove(idOrIndex: string | number): {
    removed: MediaTrack | null;
    activeChanged: boolean;
  } {
    const idx =
      typeof idOrIndex === "number"
        ? idOrIndex
        : this.tracks.findIndex((t) => t.id === idOrIndex);

    if (idx < 0 || idx >= this.tracks.length) {
      return { removed: null, activeChanged: false };
    }

    const [removed] = this.tracks.splice(idx, 1);
    let activeChanged = false;

    if (this.tracks.length === 0) {
      this.currentIndex = -1;
      activeChanged = true;
    } else if (idx < this.currentIndex) {
      this.currentIndex -= 1;
    } else if (idx === this.currentIndex) {
      this.currentIndex = Math.min(this.currentIndex, this.tracks.length - 1);
      activeChanged = true;
    }

    if (this.shuffle) {
      this.rebuildShuffleOrder(this.currentIndex);
    }

    return { removed, activeChanged };
  }

  move(fromIndex: number, toIndex: number): void {
    if (
      fromIndex < 0 ||
      fromIndex >= this.tracks.length ||
      toIndex < 0 ||
      toIndex >= this.tracks.length ||
      fromIndex === toIndex
    ) {
      return;
    }

    const activeId =
      this.currentIndex >= 0 ? this.tracks[this.currentIndex]?.id : null;
    const [item] = this.tracks.splice(fromIndex, 1);
    this.tracks.splice(toIndex, 0, item);

    if (activeId !== null) {
      this.currentIndex = this.tracks.findIndex((t) => t.id === activeId);
    }

    if (this.shuffle) {
      this.rebuildShuffleOrder(this.currentIndex);
    }
  }

  clear(): void {
    this.tracks = [];
    this.currentIndex = -1;
    this.shuffleOrder = [];
  }

  select(idOrIndex: string | number): MediaTrack | null {
    const idx =
      typeof idOrIndex === "number"
        ? idOrIndex
        : this.tracks.findIndex((t) => t.id === idOrIndex);

    if (idx < 0 || idx >= this.tracks.length) {
      return null;
    }

    this.currentIndex = idx;
    if (this.shuffle && !this.shuffleOrder.includes(idx)) {
      this.rebuildShuffleOrder(idx);
    }
    return this.tracks[this.currentIndex];
  }

  setRepeat(mode: RepeatMode): void {
    this.repeat = mode;
  }

  cycleRepeat(): RepeatMode {
    const order: RepeatMode[] = ["off", "all", "one"];
    const next = order[(order.indexOf(this.repeat) + 1) % order.length];
    this.repeat = next;
    return next;
  }

  setShuffle(enabled: boolean): void {
    if (this.shuffle === enabled) return;
    this.shuffle = enabled;
    if (enabled) {
      this.rebuildShuffleOrder(this.currentIndex);
    } else {
      this.shuffleOrder = [];
    }
  }

  toggleShuffle(): boolean {
    this.setShuffle(!this.shuffle);
    return this.shuffle;
  }

  /**
   * Computes and advances to the next track index.
   * When `manual` is true, `repeat === "one"` still advances to the next track.
   */
  next(manual = false): MediaTrack | null {
    if (this.tracks.length === 0) return null;

    if (!manual && this.repeat === "one") {
      return this.tracks[this.currentIndex] ?? null;
    }

    if (this.shuffle) {
      if (this.shuffleOrder.length !== this.tracks.length) {
        this.rebuildShuffleOrder(this.currentIndex);
      }
      const pos = this.shuffleOrder.indexOf(this.currentIndex);
      const nextPos = pos + 1;
      if (nextPos < this.shuffleOrder.length) {
        this.currentIndex = this.shuffleOrder[nextPos];
        return this.tracks[this.currentIndex];
      }
      if (this.repeat === "all") {
        this.rebuildShuffleOrder(-1);
        this.currentIndex = this.shuffleOrder[0];
        return this.tracks[this.currentIndex];
      }
      return null;
    }

    const nextIdx = this.currentIndex + 1;
    if (nextIdx < this.tracks.length) {
      this.currentIndex = nextIdx;
      return this.tracks[this.currentIndex];
    }

    if (this.repeat === "all") {
      this.currentIndex = 0;
      return this.tracks[this.currentIndex];
    }

    return null;
  }

  prev(): MediaTrack | null {
    if (this.tracks.length === 0) return null;

    if (this.shuffle) {
      if (this.shuffleOrder.length !== this.tracks.length) {
        this.rebuildShuffleOrder(this.currentIndex);
      }
      const pos = this.shuffleOrder.indexOf(this.currentIndex);
      if (pos > 0) {
        this.currentIndex = this.shuffleOrder[pos - 1];
        return this.tracks[this.currentIndex];
      }
      if (this.repeat === "all") {
        this.currentIndex = this.shuffleOrder[this.shuffleOrder.length - 1];
        return this.tracks[this.currentIndex];
      }
      return null;
    }

    const prevIdx = this.currentIndex - 1;
    if (prevIdx >= 0) {
      this.currentIndex = prevIdx;
      return this.tracks[this.currentIndex];
    }

    if (this.repeat === "all") {
      this.currentIndex = this.tracks.length - 1;
      return this.tracks[this.currentIndex];
    }

    return null;
  }

  private rebuildShuffleOrder(pinFirstIndex: number): void {
    const indices = this.tracks.map((_, i) => i).filter((i) => i !== pinFirstIndex);
    for (let i = indices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [indices[i], indices[j]] = [indices[j], indices[i]];
    }
    this.shuffleOrder =
      pinFirstIndex >= 0 && pinFirstIndex < this.tracks.length
        ? [pinFirstIndex, ...indices]
        : indices;
  }
}

function clampIndex(idx: number, length: number): number {
  if (length <= 0) return -1;
  return Math.max(0, Math.min(length - 1, idx));
}
