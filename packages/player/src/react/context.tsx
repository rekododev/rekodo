import * as React from "react";
import type { MediaEngine } from "../core/engine";

const PlayerContext = React.createContext<MediaEngine | null>(null);

export interface PlayerProviderProps {
  player: MediaEngine;
  children: React.ReactNode;
}

/**
 * Provides a headless `MediaEngine` / `AudioPlayerEngine` / `VideoPlayerEngine`
 * instance down the React tree for global / persistent playback bars.
 */
export function PlayerProvider({ player, children }: PlayerProviderProps) {
  return (
    <PlayerContext.Provider value={player}>{children}</PlayerContext.Provider>
  );
}

/**
 * Returns the nearest `MediaEngine` from `<PlayerProvider />`.
 * Throws if called outside a `<PlayerProvider />`.
 */
export function usePlayerContext<T extends MediaEngine = MediaEngine>(): T {
  const ctx = React.useContext(PlayerContext);
  if (!ctx) {
    throw new Error("usePlayerContext must be used within a <PlayerProvider>");
  }
  return ctx as T;
}
