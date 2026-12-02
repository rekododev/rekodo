import * as React from "react";
import {
  AudioPlayerEngine,
  createAudioPlayer,
  type AudioPlayerOptions,
  type AudioPlayerState,
} from "../audio/audio-player";
import type { MediaEngine } from "../core/engine";
import {
  attachKeyboardShortcuts,
  type KeyboardShortcutOptions,
} from "../core/shortcuts";
import type { PlayerState } from "../types";
import {
  createVideoPlayer,
  VideoPlayerEngine,
  type VideoPlayerOptions,
  type VideoPlayerState,
} from "../video/video-player";

/**
 * Subscribes a React component to any `MediaEngine` (or subclass) using
 * `useSyncExternalStore` for tear-free React 18/19 rendering.
 */
export function usePlayerState<
  TEngine extends MediaEngine,
  TState extends PlayerState = ReturnType<TEngine["getState"]>,
>(player: TEngine): TState {
  return React.useSyncExternalStore(
    React.useCallback(
      (onStoreChange) => player.subscribe(() => onStoreChange()),
      [player]
    ),
    () => player.getState() as TState,
    () => player.getState() as TState
  );
}

export interface UseAudioPlayerResult extends AudioPlayerState {
  player: AudioPlayerEngine;
  play: AudioPlayerEngine["play"];
  pause: AudioPlayerEngine["pause"];
  toggle: AudioPlayerEngine["toggle"];
  stop: AudioPlayerEngine["stop"];
  seek: AudioPlayerEngine["seek"];
  seekBy: AudioPlayerEngine["seekBy"];
  seekProgress: AudioPlayerEngine["seekProgress"];
  setVolume: AudioPlayerEngine["setVolume"];
  setMuted: AudioPlayerEngine["setMuted"];
  toggleMute: AudioPlayerEngine["toggleMute"];
  setPlaybackRate: AudioPlayerEngine["setPlaybackRate"];
  load: AudioPlayerEngine["load"];
  setTracks: AudioPlayerEngine["setTracks"];
  addTracks: AudioPlayerEngine["addTracks"];
  removeTrack: AudioPlayerEngine["removeTrack"];
  select: AudioPlayerEngine["select"];
  next: AudioPlayerEngine["next"];
  prev: AudioPlayerEngine["prev"];
  setRepeat: AudioPlayerEngine["setRepeat"];
  cycleRepeat: AudioPlayerEngine["cycleRepeat"];
  setShuffle: AudioPlayerEngine["setShuffle"];
  toggleShuffle: AudioPlayerEngine["toggleShuffle"];
  seekToChapter: AudioPlayerEngine["seekToChapter"];
  nextChapter: AudioPlayerEngine["nextChapter"];
  prevChapter: AudioPlayerEngine["prevChapter"];
  setLoopRange: AudioPlayerEngine["setLoopRange"];
  clearLoopRange: AudioPlayerEngine["clearLoopRange"];
  setQuality: AudioPlayerEngine["setQuality"];
  setAudioTrack: AudioPlayerEngine["setAudioTrack"];
  setLyrics: AudioPlayerEngine["setLyrics"];
}

/**
 * Creates and manages a headless `AudioPlayerEngine` bound to the component lifecycle.
 * Destroys the engine automatically on unmount.
 */
export function useAudioPlayer(
  options?: AudioPlayerOptions
): UseAudioPlayerResult {
  const playerRef = React.useRef<AudioPlayerEngine | null>(null);
  const destroyTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  if (!playerRef.current) {
    playerRef.current = createAudioPlayer(options);
  }
  const player = playerRef.current;

  React.useEffect(() => {
    if (destroyTimerRef.current !== null) {
      clearTimeout(destroyTimerRef.current);
      destroyTimerRef.current = null;
    }
    return () => {
      destroyTimerRef.current = setTimeout(() => {
        player.destroy();
        if (playerRef.current === player) {
          playerRef.current = null;
        }
      }, 0);
    };
  }, [player]);

  const state = usePlayerState<AudioPlayerEngine, AudioPlayerState>(player);

  return React.useMemo(
    () => ({
      ...state,
      player,
      play: () => player.play(),
      pause: () => player.pause(),
      toggle: () => player.toggle(),
      stop: () => player.stop(),
      seek: (t) => player.seek(t),
      seekBy: (d) => player.seekBy(d),
      seekProgress: (p) => player.seekProgress(p),
      setVolume: (v) => player.setVolume(v),
      setMuted: (m) => player.setMuted(m),
      toggleMute: () => player.toggleMute(),
      setPlaybackRate: (r) => player.setPlaybackRate(r),
      load: (track, autoPlay) => player.load(track, autoPlay),
      setTracks: (tracks, startIndex, autoPlay) =>
        player.setTracks(tracks, startIndex, autoPlay),
      addTracks: (tracks, index) => player.addTracks(tracks, index),
      removeTrack: (idOrIndex) => player.removeTrack(idOrIndex),
      select: (idOrIndex, autoPlay) => player.select(idOrIndex, autoPlay),
      next: (autoPlay) => player.next(autoPlay),
      prev: (autoPlay, threshold) => player.prev(autoPlay, threshold),
      setRepeat: (mode) => player.setRepeat(mode),
      cycleRepeat: () => player.cycleRepeat(),
      setShuffle: (enabled) => player.setShuffle(enabled),
      toggleShuffle: () => player.toggleShuffle(),
      seekToChapter: (idOrIndex) => player.seekToChapter(idOrIndex),
      nextChapter: () => player.nextChapter(),
      prevChapter: () => player.prevChapter(),
      setLoopRange: (range) => player.setLoopRange(range),
      clearLoopRange: () => player.clearLoopRange(),
      setQuality: (id) => player.setQuality(id),
      setAudioTrack: (id) => player.setAudioTrack(id),
      setLyrics: (lyrics) => player.setLyrics(lyrics),
    }),
    [state, player]
  );
}

export interface UseVideoPlayerResult extends VideoPlayerState {
  player: VideoPlayerEngine;
  /** Callback ref to attach directly to a `<video ref={videoRef} />` element. */
  videoRef: (node: HTMLVideoElement | null) => void;
  /** Optional callback ref for the player container targeted by Fullscreen API. */
  containerRef: (node: HTMLElement | null) => void;
  play: VideoPlayerEngine["play"];
  pause: VideoPlayerEngine["pause"];
  toggle: VideoPlayerEngine["toggle"];
  stop: VideoPlayerEngine["stop"];
  seek: VideoPlayerEngine["seek"];
  seekBy: VideoPlayerEngine["seekBy"];
  seekProgress: VideoPlayerEngine["seekProgress"];
  setVolume: VideoPlayerEngine["setVolume"];
  setMuted: VideoPlayerEngine["setMuted"];
  toggleMute: VideoPlayerEngine["toggleMute"];
  setPlaybackRate: VideoPlayerEngine["setPlaybackRate"];
  load: VideoPlayerEngine["load"];
  setTracks: VideoPlayerEngine["setTracks"];
  select: VideoPlayerEngine["select"];
  next: VideoPlayerEngine["next"];
  prev: VideoPlayerEngine["prev"];
  setRepeat: VideoPlayerEngine["setRepeat"];
  cycleRepeat: VideoPlayerEngine["cycleRepeat"];
  setShuffle: VideoPlayerEngine["setShuffle"];
  toggleShuffle: VideoPlayerEngine["toggleShuffle"];
  seekToChapter: VideoPlayerEngine["seekToChapter"];
  nextChapter: VideoPlayerEngine["nextChapter"];
  prevChapter: VideoPlayerEngine["prevChapter"];
  setLoopRange: VideoPlayerEngine["setLoopRange"];
  clearLoopRange: VideoPlayerEngine["clearLoopRange"];
  setQuality: VideoPlayerEngine["setQuality"];
  setAudioTrack: VideoPlayerEngine["setAudioTrack"];
  enterFullscreen: VideoPlayerEngine["enterFullscreen"];
  exitFullscreen: VideoPlayerEngine["exitFullscreen"];
  toggleFullscreen: VideoPlayerEngine["toggleFullscreen"];
  enterPiP: VideoPlayerEngine["enterPiP"];
  exitPiP: VideoPlayerEngine["exitPiP"];
  togglePiP: VideoPlayerEngine["togglePiP"];
  setTextTrack: VideoPlayerEngine["setTextTrack"];
  disableTextTracks: VideoPlayerEngine["disableTextTracks"];
  notifyUserActivity: VideoPlayerEngine["notifyUserActivity"];
}

/**
 * Creates and manages a headless `VideoPlayerEngine` with callback refs
 * (`videoRef` and `containerRef`) for wiring to any `<video>` element.
 */
export function useVideoPlayer(
  options?: VideoPlayerOptions
): UseVideoPlayerResult {
  const playerRef = React.useRef<VideoPlayerEngine | null>(null);
  const destroyTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  if (!playerRef.current) {
    playerRef.current = createVideoPlayer(options);
  }
  const player = playerRef.current;

  React.useEffect(() => {
    if (destroyTimerRef.current !== null) {
      clearTimeout(destroyTimerRef.current);
      destroyTimerRef.current = null;
    }
    return () => {
      destroyTimerRef.current = setTimeout(() => {
        player.destroy();
        if (playerRef.current === player) {
          playerRef.current = null;
        }
      }, 0);
    };
  }, [player]);

  const videoRef = React.useCallback(
    (node: HTMLVideoElement | null) => {
      if (node) {
        player.attachVideo(node);
      } else {
        player.detachElement();
      }
    },
    [player]
  );

  const containerRef = React.useCallback(
    (node: HTMLElement | null) => {
      player.setContainer(node);
    },
    [player]
  );

  const state = usePlayerState<VideoPlayerEngine, VideoPlayerState>(player);

  return React.useMemo(
    () => ({
      ...state,
      player,
      videoRef,
      containerRef,
      play: () => player.play(),
      pause: () => player.pause(),
      toggle: () => player.toggle(),
      stop: () => player.stop(),
      seek: (t) => player.seek(t),
      seekBy: (d) => player.seekBy(d),
      seekProgress: (p) => player.seekProgress(p),
      setVolume: (v) => player.setVolume(v),
      setMuted: (m) => player.setMuted(m),
      toggleMute: () => player.toggleMute(),
      setPlaybackRate: (r) => player.setPlaybackRate(r),
      load: (track, autoPlay) => player.load(track, autoPlay),
      setTracks: (tracks, startIndex, autoPlay) =>
        player.setTracks(tracks, startIndex, autoPlay),
      select: (idOrIndex, autoPlay) => player.select(idOrIndex, autoPlay),
      next: (autoPlay) => player.next(autoPlay),
      prev: (autoPlay, threshold) => player.prev(autoPlay, threshold),
      setRepeat: (mode) => player.setRepeat(mode),
      cycleRepeat: () => player.cycleRepeat(),
      setShuffle: (enabled) => player.setShuffle(enabled),
      toggleShuffle: () => player.toggleShuffle(),
      seekToChapter: (idOrIndex) => player.seekToChapter(idOrIndex),
      nextChapter: () => player.nextChapter(),
      prevChapter: () => player.prevChapter(),
      setLoopRange: (range) => player.setLoopRange(range),
      clearLoopRange: () => player.clearLoopRange(),
      setQuality: (id) => player.setQuality(id),
      setAudioTrack: (id) => player.setAudioTrack(id),
      enterFullscreen: () => player.enterFullscreen(),
      exitFullscreen: () => player.exitFullscreen(),
      toggleFullscreen: () => player.toggleFullscreen(),
      enterPiP: () => player.enterPiP(),
      exitPiP: () => player.exitPiP(),
      togglePiP: () => player.togglePiP(),
      setTextTrack: (index) => player.setTextTrack(index),
      disableTextTracks: () => player.disableTextTracks(),
      notifyUserActivity: () => player.notifyUserActivity(),
    }),
    [state, player, videoRef, containerRef]
  );
}

/**
 * Samples live normalized frequency bar levels (0..1) from an `AudioPlayerEngine`
 * on `requestAnimationFrame` while playing.
 */
export function useAudioAnalyser(
  player: AudioPlayerEngine,
  options?: { bars?: number; fps?: number }
): number[] {
  const bars = options?.bars ?? 8;
  const fps = options?.fps ?? 30;
  const state = usePlayerState<AudioPlayerEngine, AudioPlayerState>(player);
  const [levels, setLevels] = React.useState<number[]>(() =>
    new Array<number>(bars).fill(0)
  );

  React.useEffect(() => {
    if (!state.isPlaying) {
      setLevels(new Array<number>(bars).fill(0));
      return;
    }

    let rafId = 0;
    let lastTime = 0;
    const minInterval = fps > 0 ? 1000 / fps : 0;

    const tick = (now: number) => {
      if (now - lastTime >= minInterval) {
        lastTime = now;
        setLevels(player.getFrequencyLevels(bars));
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [player, state.isPlaying, bars, fps]);

  return levels;
}

/**
 * Binds standard media player keyboard shortcuts (Space/K, Arrow keys, J/L, M, F, P, 0-9)
 * to a player instance for the lifetime of the component.
 */
export function useKeyboardShortcuts(
  player: MediaEngine | VideoPlayerEngine,
  options?: KeyboardShortcutOptions & { active?: boolean }
): void {
  const active = options?.active ?? true;

  React.useEffect(() => {
    if (!active) return;
    return attachKeyboardShortcuts(player, options);
  }, [
    player,
    active,
    options?.seekStep,
    options?.largeSeekStep,
    options?.volumeStep,
    options?.numberSeek,
    options?.ignoreInputs,
    options?.target,
  ]);
}
