import type { MediaTrack } from "../types";

export interface MediaSessionController {
  play(): Promise<void>;
  pause(): void;
  seek(time: number): void;
  seekBy(delta: number): void;
  next(): Promise<void>;
  prev(): Promise<void>;
  stop(): void;
}

export interface MediaSessionBridge {
  updateMetadata(track: MediaTrack | null): void;
  updatePlaybackState(state: MediaSessionPlaybackState): void;
  updatePositionState(position: {
    duration: number;
    playbackRate: number;
    position: number;
  }): void;
  detach(): void;
}

export function createMediaSessionBridge(
  controller: MediaSessionController
): MediaSessionBridge {
  const hasMediaSession =
    typeof navigator !== "undefined" && "mediaSession" in navigator;

  if (!hasMediaSession) {
    return {
      updateMetadata() {},
      updatePlaybackState() {},
      updatePositionState() {},
      detach() {},
    };
  }

  const ms = navigator.mediaSession;
  const actions: Array<[MediaSessionAction, MediaSessionActionHandler]> = [
    ["play", () => void controller.play()],
    ["pause", () => controller.pause()],
    ["stop", () => controller.stop()],
    ["previoustrack", () => void controller.prev()],
    ["nexttrack", () => void controller.next()],
    [
      "seekbackward",
      (details) => controller.seekBy(-(details.seekOffset ?? 10)),
    ],
    [
      "seekforward",
      (details) => controller.seekBy(details.seekOffset ?? 10),
    ],
    [
      "seekto",
      (details) => {
        if (typeof details.seekTime === "number") {
          controller.seek(details.seekTime);
        }
      },
    ],
  ];

  for (const [action, handler] of actions) {
    try {
      ms.setActionHandler(action, handler);
    } catch {
      // Action not supported by this browser
    }
  }

  return {
    updateMetadata(track) {
      if (typeof MediaMetadata === "undefined") return;
      if (!track) {
        ms.metadata = null;
        return;
      }
      const art = track.artwork ?? track.poster;
      ms.metadata = new MediaMetadata({
        title: track.title ?? "",
        artist: track.artist ?? "",
        album: track.album ?? "",
        artwork: art ? [{ src: art }] : [],
      });
    },
    updatePlaybackState(state) {
      try {
        ms.playbackState = state;
      } catch {
        // Ignore unsupported state
      }
    },
    updatePositionState({ duration, playbackRate, position }) {
      if (typeof ms.setPositionState !== "function") return;
      if (!Number.isFinite(duration) || duration <= 0) return;
      try {
        ms.setPositionState({
          duration,
          playbackRate: playbackRate > 0 ? playbackRate : 1,
          position: Math.max(0, Math.min(duration, position)),
        });
      } catch {
        // Ignore invalid position state
      }
    },
    detach() {
      for (const [action] of actions) {
        try {
          ms.setActionHandler(action, null);
        } catch {
          // Ignore
        }
      }
    },
  };
}
