export interface TextTrackInfo {
  index: number;
  id: string;
  label: string;
  language: string;
  kind: TextTrackKind;
  mode: TextTrackMode;
}

export function getFullscreenElement(): Element | null {
  if (typeof document === "undefined") return null;
  const doc = document as Document & {
    webkitFullscreenElement?: Element | null;
  };
  return doc.fullscreenElement ?? doc.webkitFullscreenElement ?? null;
}

export async function requestFullscreen(target: HTMLElement): Promise<boolean> {
  const el = target as HTMLElement & {
    webkitRequestFullscreen?: () => Promise<void> | void;
    webkitEnterFullscreen?: () => void;
  };
  try {
    if (el.requestFullscreen) {
      await el.requestFullscreen();
      return true;
    }
    if (el.webkitRequestFullscreen) {
      await el.webkitRequestFullscreen();
      return true;
    }
    if (el.webkitEnterFullscreen) {
      el.webkitEnterFullscreen();
      return true;
    }
  } catch {
    // Fullscreen denied or unsupported
  }
  return false;
}

export async function exitFullscreen(): Promise<void> {
  if (typeof document === "undefined") return;
  const doc = document as Document & {
    webkitFullscreenElement?: Element | null;
    webkitExitFullscreen?: () => Promise<void> | void;
  };
  try {
    if (doc.fullscreenElement && doc.exitFullscreen) {
      await doc.exitFullscreen();
    } else if (doc.webkitFullscreenElement && doc.webkitExitFullscreen) {
      await doc.webkitExitFullscreen();
    }
  } catch {
    // Ignore
  }
}

export function isPictureInPictureSupported(): boolean {
  return (
    typeof document !== "undefined" &&
    "pictureInPictureEnabled" in document &&
    Boolean(document.pictureInPictureEnabled)
  );
}

export async function enterPictureInPicture(
  video: HTMLVideoElement
): Promise<boolean> {
  if (!isPictureInPictureSupported()) return false;
  try {
    if (document.pictureInPictureElement !== video) {
      await video.requestPictureInPicture();
    }
    return true;
  } catch {
    return false;
  }
}

export async function exitPictureInPicture(): Promise<void> {
  if (typeof document === "undefined") return;
  try {
    if (document.pictureInPictureElement && document.exitPictureInPicture) {
      await document.exitPictureInPicture();
    }
  } catch {
    // Ignore
  }
}

export function readTextTracks(video: HTMLVideoElement | null): TextTrackInfo[] {
  if (!video || !video.textTracks) return [];
  const result: TextTrackInfo[] = [];
  for (let i = 0; i < video.textTracks.length; i++) {
    const t = video.textTracks[i];
    result.push({
      index: i,
      id: t.id || `track-${i}`,
      label: t.label || t.language || `Subtitle ${i + 1}`,
      language: t.language || "",
      kind: t.kind,
      mode: t.mode,
    });
  }
  return result;
}

export class IdleController {
  private timer: ReturnType<typeof setTimeout> | null = null;
  private idle = false;
  private readonly delayMs: number;
  private readonly onChange: (idle: boolean) => void;

  constructor(delayMs: number, onChange: (idle: boolean) => void) {
    this.delayMs = delayMs;
    this.onChange = onChange;
  }

  isIdle(): boolean {
    return this.idle;
  }

  notifyActivity(shouldAutoIdle = true): void {
    this.clearTimer();
    if (this.idle) {
      this.idle = false;
      this.onChange(false);
    }
    if (shouldAutoIdle && this.delayMs > 0) {
      this.timer = setTimeout(() => {
        this.idle = true;
        this.onChange(true);
      }, this.delayMs);
    }
  }

  reset(): void {
    this.clearTimer();
    if (this.idle) {
      this.idle = false;
      this.onChange(false);
    }
  }

  destroy(): void {
    this.clearTimer();
  }

  private clearTimer(): void {
    if (this.timer !== null) {
      clearTimeout(this.timer);
      this.timer = null;
    }
  }
}
