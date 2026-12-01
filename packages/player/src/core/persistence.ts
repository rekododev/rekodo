import type { PersistenceOptions, StorageLike } from "../types";

export interface PersistedPlayerData {
  volume?: number;
  muted?: boolean;
  playbackRate?: number;
  trackId?: string;
  currentTime?: number;
}

const DEFAULT_KEY = "rekodo:player";

function getDefaultStorage(): StorageLike | null {
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    // Storage access blocked (private browsing / sandboxed iframe)
  }
  return null;
}

export class PlayerPersistence {
  private readonly key: string;
  private readonly storage: StorageLike | null;
  readonly saveVolume: boolean;
  readonly savePlaybackRate: boolean;
  readonly savePosition: boolean;

  constructor(options: boolean | PersistenceOptions) {
    const opts: PersistenceOptions =
      typeof options === "boolean" ? {} : options;
    this.key = opts.key ?? DEFAULT_KEY;
    this.storage = opts.storage ?? getDefaultStorage();
    this.saveVolume = opts.volume ?? true;
    this.savePlaybackRate = opts.playbackRate ?? true;
    this.savePosition = opts.position ?? false;
  }

  load(): PersistedPlayerData {
    if (!this.storage) return {};
    try {
      const raw = this.storage.getItem(this.key);
      if (!raw) return {};
      const parsed = JSON.parse(raw) as PersistedPlayerData;
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch {
      return {};
    }
  }

  save(patch: PersistedPlayerData): void {
    if (!this.storage) return;
    try {
      const existing = this.load();
      const next: PersistedPlayerData = { ...existing };

      if (this.saveVolume) {
        if (patch.volume !== undefined) next.volume = patch.volume;
        if (patch.muted !== undefined) next.muted = patch.muted;
      }
      if (this.savePlaybackRate && patch.playbackRate !== undefined) {
        next.playbackRate = patch.playbackRate;
      }
      if (this.savePosition) {
        if (patch.trackId !== undefined) next.trackId = patch.trackId;
        if (patch.currentTime !== undefined) next.currentTime = patch.currentTime;
      }

      this.storage.setItem(this.key, JSON.stringify(next));
    } catch {
      // Ignore quota / security errors
    }
  }

  clear(): void {
    if (!this.storage) return;
    try {
      this.storage.removeItem(this.key);
    } catch {
      // Ignore
    }
  }
}
