import { MediaEngine } from "../core/engine";
import type {
  MediaEngineOptions,
  MediaTrack,
  PlayerState,
} from "../types";
import {
  enterPictureInPicture,
  exitFullscreen,
  exitPictureInPicture,
  getFullscreenElement,
  IdleController,
  isPictureInPictureSupported,
  readTextTracks,
  requestFullscreen,
  type TextTrackInfo,
} from "./controls";

export interface VideoPlayerOptions
  extends Omit<MediaEngineOptions, "kind" | "element"> {
  /** Existing HTMLVideoElement to bind to (can also be attached later via `attachVideo`). */
  element?: HTMLVideoElement;
  /** Container element to target for Fullscreen API (defaults to the video element). */
  container?: HTMLElement;
  /** Auto-idle timeout in ms for hiding video controls while playing. Defaults to 3000. */
  idleTimeoutMs?: number;
}

export interface VideoPlayerState extends PlayerState {
  isFullscreen: boolean;
  isPiP: boolean;
  pipSupported: boolean;
  isIdle: boolean;
  videoWidth: number;
  videoHeight: number;
  textTracks: TextTrackInfo[];
  activeTextTrackIndex: number;
}

/**
 * Headless video playback engine extending `MediaEngine` with:
 * - Fullscreen & Picture-in-Picture (PiP) management
 * - WebVTT / TextTrack subtitles & captions selection
 * - Video dimensions tracking
 * - Auto-hide controls idle timer
 */
export class VideoPlayerEngine extends MediaEngine {
  private container: HTMLElement | null;
  private readonly idleController: IdleController;
  private videoState: {
    isFullscreen: boolean;
    isPiP: boolean;
    isIdle: boolean;
    videoWidth: number;
    videoHeight: number;
    textTracks: TextTrackInfo[];
    activeTextTrackIndex: number;
  };
  private videoCleanup: Array<() => void> = [];
  private videoStateVersion = 0;
  private cachedVideoVersion = -1;
  private cachedBaseState: PlayerState | null = null;
  private cachedVideoState: VideoPlayerState | null = null;

  constructor(options: VideoPlayerOptions = {}) {
    super({
      ...options,
      kind: "video",
      element: options.element,
    });

    this.container = options.container ?? null;
    this.videoState = {
      isFullscreen: false,
      isPiP: false,
      isIdle: false,
      videoWidth: 0,
      videoHeight: 0,
      textTracks: [],
      activeTextTrackIndex: -1,
    };

    this.idleController = new IdleController(
      options.idleTimeoutMs ?? 3000,
      (idle) => {
        if (this.videoState.isIdle !== idle) {
          this.videoState.isIdle = idle;
          this.emitVideoStateChange();
        }
      }
    );

    this.bindDocumentFullscreenEvents();
    if (options.element) {
      this.bindVideoSpecificEvents(options.element);
    }
  }

  override getState(): VideoPlayerState {
    if (
      this.cachedVideoState &&
      this.cachedBaseState === this.state &&
      this.cachedVideoVersion === this.videoStateVersion
    ) {
      return this.cachedVideoState;
    }

    this.cachedBaseState = this.state;
    this.cachedVideoVersion = this.videoStateVersion;
    this.cachedVideoState = {
      ...this.state,
      ...this.videoState,
      pipSupported: isPictureInPictureSupported(),
    };
    return this.cachedVideoState;
  }

  private emitVideoStateChange(): void {
    this.videoStateVersion += 1;
    this.emitter.emit("stateChange", this.getState());
  }

  attachVideo(video: HTMLVideoElement, container?: HTMLElement | null): void {
    if (container !== undefined) {
      this.container = container;
    }
    if (this.media === video) return;
    this.attachElement(video, false);
    this.bindVideoSpecificEvents(video);
    this.syncExternalTextTracks(video, this.state.currentTrack);
  }

  setContainer(container: HTMLElement | null): void {
    this.container = container;
  }

  // ---------------------------------------------------------------------------
  // Fullscreen & PiP
  // ---------------------------------------------------------------------------

  async enterFullscreen(): Promise<boolean> {
    const target = this.container ?? this.media;
    if (!target) return false;
    const ok = await requestFullscreen(target);
    if (ok) {
      this.videoState.isFullscreen = true;
      this.emitVideoStateChange();
    }
    return ok;
  }

  async exitFullscreen(): Promise<void> {
    await exitFullscreen();
    this.videoState.isFullscreen = false;
    this.emitVideoStateChange();
  }

  async toggleFullscreen(): Promise<void> {
    if (this.videoState.isFullscreen || getFullscreenElement() !== null) {
      await this.exitFullscreen();
    } else {
      await this.enterFullscreen();
    }
  }

  async enterPiP(): Promise<boolean> {
    if (!this.media || !(this.media instanceof HTMLVideoElement)) return false;
    return enterPictureInPicture(this.media);
  }

  async exitPiP(): Promise<void> {
    await exitPictureInPicture();
  }

  async togglePiP(): Promise<void> {
    if (this.videoState.isPiP) {
      await this.exitPiP();
    } else {
      await this.enterPiP();
    }
  }

  // ---------------------------------------------------------------------------
  // TextTracks / Subtitles / Captions
  // ---------------------------------------------------------------------------

  /**
   * Activates a subtitle/caption track by index, or passes `-1` to disable all captions.
   */
  setTextTrack(index: number): void {
    const video = this.media as HTMLVideoElement | null;
    if (!video || !video.textTracks) return;

    for (let i = 0; i < video.textTracks.length; i++) {
      video.textTracks[i].mode = i === index ? "showing" : "disabled";
    }

    this.refreshTextTracks(video);
  }

  disableTextTracks(): void {
    this.setTextTrack(-1);
  }

  // ---------------------------------------------------------------------------
  // Controls Auto-Idle
  // ---------------------------------------------------------------------------

  notifyUserActivity(): void {
    this.idleController.notifyActivity(this.state.isPlaying);
  }

  override destroy(): void {
    this.idleController.destroy();
    for (const cleanup of this.videoCleanup) cleanup();
    this.videoCleanup = [];
    super.destroy();
  }

  protected override async loadTrackInternal(
    track: MediaTrack,
    opts?: { autoPlay?: boolean; startTime?: number }
  ): Promise<void> {
    await super.loadTrackInternal(track, opts);
    if (this.media && this.media instanceof HTMLVideoElement) {
      if (track.poster) {
        this.media.poster = track.poster;
      }
      this.syncExternalTextTracks(this.media, track);
    }
  }

  private bindDocumentFullscreenEvents(): void {
    if (typeof document === "undefined") return;
    const onFsChange = () => {
      const fsEl = getFullscreenElement();
      const target = this.container ?? this.media;
      const isFullscreen = Boolean(
        fsEl && (fsEl === target || (target && fsEl.contains(target)))
      );
      if (this.videoState.isFullscreen !== isFullscreen) {
        this.videoState.isFullscreen = isFullscreen;
        this.emitVideoStateChange();
      }
    };
    document.addEventListener("fullscreenchange", onFsChange);
    document.addEventListener("webkitfullscreenchange", onFsChange);
    this.videoCleanup.push(() => {
      document.removeEventListener("fullscreenchange", onFsChange);
      document.removeEventListener("webkitfullscreenchange", onFsChange);
    });
  }

  private bindVideoSpecificEvents(video: HTMLVideoElement): void {
    const onResize = () => {
      this.videoState.videoWidth = video.videoWidth;
      this.videoState.videoHeight = video.videoHeight;
      this.emitVideoStateChange();
    };
    const onEnterPiP = () => {
      this.videoState.isPiP = true;
      this.emitVideoStateChange();
    };
    const onLeavePiP = () => {
      this.videoState.isPiP = false;
      this.emitVideoStateChange();
    };
    const onPlay = () => {
      this.idleController.notifyActivity(true);
    };
    const onPause = () => {
      this.idleController.reset();
    };
    const onTracksChange = () => {
      this.refreshTextTracks(video);
    };

    video.addEventListener("loadedmetadata", onResize);
    video.addEventListener("resize", onResize);
    video.addEventListener("enterpictureinpicture", onEnterPiP);
    video.addEventListener("leavepictureinpicture", onLeavePiP);
    video.addEventListener("playing", onPlay);
    video.addEventListener("pause", onPause);
    video.textTracks?.addEventListener?.("change", onTracksChange);
    video.textTracks?.addEventListener?.("addtrack", onTracksChange);
    video.textTracks?.addEventListener?.("removetrack", onTracksChange);

    this.videoCleanup.push(() => {
      video.removeEventListener("loadedmetadata", onResize);
      video.removeEventListener("resize", onResize);
      video.removeEventListener("enterpictureinpicture", onEnterPiP);
      video.removeEventListener("leavepictureinpicture", onLeavePiP);
      video.removeEventListener("playing", onPlay);
      video.removeEventListener("pause", onPause);
      video.textTracks?.removeEventListener?.("change", onTracksChange);
      video.textTracks?.removeEventListener?.("addtrack", onTracksChange);
      video.textTracks?.removeEventListener?.("removetrack", onTracksChange);
    });
  }

  private syncExternalTextTracks(
    video: HTMLVideoElement,
    track: MediaTrack | null
  ): void {
    // Remove previously injected <track> elements owned by Rekodo
    const existing = video.querySelectorAll("track[data-rekodo-track]");
    existing.forEach((node) => node.remove());

    if (track?.textTracks && typeof document !== "undefined") {
      for (const srcTrack of track.textTracks) {
        const el = document.createElement("track");
        el.setAttribute("data-rekodo-track", "true");
        el.src = srcTrack.src;
        el.kind = srcTrack.kind ?? "subtitles";
        el.label = srcTrack.label;
        if (srcTrack.srclang) el.srclang = srcTrack.srclang;
        if (srcTrack.default) el.default = true;
        video.appendChild(el);
      }
    }

    this.refreshTextTracks(video);
  }

  private refreshTextTracks(video: HTMLVideoElement): void {
    const tracks = readTextTracks(video);
    const activeIdx = tracks.findIndex((t) => t.mode === "showing");
    this.videoState.textTracks = tracks;
    this.videoState.activeTextTrackIndex = activeIdx;
    this.emitVideoStateChange();
  }
}

export function createVideoPlayer(
  options?: VideoPlayerOptions
): VideoPlayerEngine {
  return new VideoPlayerEngine(options);
}
