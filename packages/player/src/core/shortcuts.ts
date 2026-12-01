export interface ShortcutTarget {
  toggle(): Promise<void> | void;
  seekBy(deltaSeconds: number): void;
  getState(): { volume: number; muted: boolean; duration: number };
  setVolume(volume: number): void;
  toggleMute(): void;
  seek(time: number): void;
  toggleFullscreen?(): Promise<void> | void;
  togglePiP?(): Promise<void> | void;
}

export interface KeyboardShortcutOptions {
  /** Event target (defaults to `window`). */
  target?: EventTarget | null;
  /** Seek step in seconds for ArrowLeft / ArrowRight. Defaults to 5. */
  seekStep?: number;
  /** Large seek step in seconds for J / L keys. Defaults to 10. */
  largeSeekStep?: number;
  /** Volume step for ArrowUp / ArrowDown (0..1). Defaults to 0.05. */
  volumeStep?: number;
  /** Enable number keys 0-9 to jump to 0%-90%. Defaults to true. */
  numberSeek?: boolean;
  /** Ignore shortcuts when focus is inside an input/textarea/select/contentEditable. Defaults to true. */
  ignoreInputs?: boolean;
  /** Disable shortcuts dynamically without detaching. */
  enabled?: () => boolean;
}

function isEditableElement(target: EventTarget | null): boolean {
  if (!target || typeof HTMLElement === "undefined") return false;
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return true;
  if (target.isContentEditable) return true;
  return false;
}

/**
 * Binds standard media player keyboard shortcuts to a player instance.
 * Returns a cleanup function that removes the listener.
 */
export function attachKeyboardShortcuts(
  player: ShortcutTarget,
  options: KeyboardShortcutOptions = {}
): () => void {
  const target =
    options.target ?? (typeof window !== "undefined" ? window : null);
  if (!target) return () => {};

  const seekStep = options.seekStep ?? 5;
  const largeSeekStep = options.largeSeekStep ?? 10;
  const volumeStep = options.volumeStep ?? 0.05;
  const numberSeek = options.numberSeek ?? true;
  const ignoreInputs = options.ignoreInputs ?? true;

  const onKeyDown = (event: Event) => {
    const e = event as KeyboardEvent;
    if (options.enabled && !options.enabled()) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (ignoreInputs && isEditableElement(e.target)) return;

    const key = e.key;
    const lower = key.toLowerCase();

    if (key === " " || lower === "k") {
      e.preventDefault();
      void player.toggle();
      return;
    }

    if (key === "ArrowLeft") {
      e.preventDefault();
      player.seekBy(-seekStep);
      return;
    }

    if (key === "ArrowRight") {
      e.preventDefault();
      player.seekBy(seekStep);
      return;
    }

    if (lower === "j") {
      e.preventDefault();
      player.seekBy(-largeSeekStep);
      return;
    }

    if (lower === "l") {
      e.preventDefault();
      player.seekBy(largeSeekStep);
      return;
    }

    if (key === "ArrowUp") {
      e.preventDefault();
      const { volume } = player.getState();
      player.setVolume(Math.min(1, Number((volume + volumeStep).toFixed(2))));
      return;
    }

    if (key === "ArrowDown") {
      e.preventDefault();
      const { volume } = player.getState();
      player.setVolume(Math.max(0, Number((volume - volumeStep).toFixed(2))));
      return;
    }

    if (lower === "m") {
      e.preventDefault();
      player.toggleMute();
      return;
    }

    if (lower === "f" && player.toggleFullscreen) {
      e.preventDefault();
      void player.toggleFullscreen();
      return;
    }

    if (lower === "p" && player.togglePiP) {
      e.preventDefault();
      void player.togglePiP();
      return;
    }

    if (numberSeek && key >= "0" && key <= "9") {
      const { duration } = player.getState();
      if (Number.isFinite(duration) && duration > 0) {
        e.preventDefault();
        const digit = Number(key);
        player.seek((digit / 10) * duration);
      }
    }
  };

  target.addEventListener("keydown", onKeyDown);
  return () => target.removeEventListener("keydown", onKeyDown);
}
