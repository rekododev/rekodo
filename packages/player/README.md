# `@rekodo/player`

Headless, zero-dependency audio & video playback engine for **Rekodo** — designed to pair cleanly with [`@rekodo/react`](../react) or any custom UI.

## Subpath Exports

| Entry | Purpose |
| :--- | :--- |
| `@rekodo/player` | Core `MediaEngine`, `QueueManager`, chapters/segments, A-B loop, LRC lyrics parser, Media Session API, persistence, keyboard shortcuts |
| `@rekodo/player/audio` | `createAudioPlayer()`, Web Audio `AudioAnalyser`, `extractWaveformPeaks()` / `extractPeaksFromUrl()` |
| `@rekodo/player/video` | `createVideoPlayer()`, Fullscreen, Picture-in-Picture, TextTracks/captions, auto-idle timer |
| `@rekodo/player/streaming` | `createNativeHlsAdapter()`, `createHlsJsAdapter(Hls)`, `createDashJsAdapter(dashjs)` |
| `@rekodo/player/react` | `PlayerProvider`, `usePlayerContext`, `usePlayerState`, `useAudioPlayer`, `useVideoPlayer`, `useAudioAnalyser`, `useKeyboardShortcuts` |

## Quick Start (React + `@rekodo/react`)

```tsx
import { useAudioPlayer, useKeyboardShortcuts } from "@rekodo/player/react";
import { Button, Vinyl, Waveform, Lyrics, Tracklist } from "@rekodo/react";

export function ListeningRoom({ tracks }) {
  const player = useAudioPlayer({
    tracks,
    analyser: true,
    persist: true,
  });

  useKeyboardShortcuts(player.player);

  return (
    <>
      <Vinyl isSpinning={player.isPlaying} showTonearm />
      <Button onClick={() => void player.toggle()}>
        {player.isPlaying ? "Pause" : "Play"}
      </Button>
      <Waveform progress={player.progress} onSeek={player.seekProgress} />
      <Lyrics
        lines={player.lyrics}
        activeIndex={player.activeLyricIndex}
        onSelectLine={(line) => line.time !== undefined && player.seek(line.time)}
      />
      <Tracklist
        tracks={player.tracks}
        activeTrackId={player.currentTrack?.id}
        isPlaying={player.isPlaying}
        onSelectTrack={(t) => player.select(t.id)}
      />
    </>
  );
}
```

## Streaming (HLS / DASH)

Bring your own `hls.js` or `dashjs` so your bundle only pays for what you use:

```ts
import Hls from "hls.js";
import { createVideoPlayer } from "@rekodo/player/video";
import { createHlsJsAdapter, createNativeHlsAdapter } from "@rekodo/player/streaming";

const player = createVideoPlayer({
  streamingAdapters: [
    createHlsJsAdapter(Hls),
    createNativeHlsAdapter(),
  ],
});
```
