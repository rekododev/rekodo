# @rekodo/react

Nocturnal, audio-first React UI component library shaped by vinyl kissaten, late-night cassette culture, and underground live houses. Built on React 18/19, Tailwind CSS v4, `tailwind-variants`, and `@radix-ui/react-slot`.

## Install

```bash
bun add @rekodo/react
# or
npm install @rekodo/react
```

## Setup

Import the base stylesheet once at your app entry point (e.g. `main.tsx` or `layout.tsx`):

```tsx
import "@rekodo/react/styles.css";
```

If you are using Tailwind CSS v4, add `@source` in your global CSS so Tailwind scans `@rekodo/react` classes:

```css
@import "tailwindcss";
@source "../node_modules/@rekodo/react/dist";
```

## Quick Example

```tsx
import { useState } from "react";
import "@rekodo/react/styles.css";
import { CassettePlayer, Waveform } from "@rekodo/react";

export function ListeningDeck() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0.25);

  return (
    <div className="space-y-6 bg-black p-6">
      <CassettePlayer
        title="Midnight Echoes"
        artist="Yoru no Machi"
        accent="violet"
        isPlaying={isPlaying}
        progress={progress}
        duration={228}
        onPlayPause={() => setIsPlaying((p) => !p)}
        onSeek={setProgress}
      />
      <Waveform
        variant="mirror"
        accent="violet"
        progress={progress}
        duration={228}
        showTime
        onSeek={setProgress}
      />
    </div>
  );
}
```

## What's Included (46 Components)

- **Audio & Media:** `CassettePlayer`, `Vinyl`, `AudioPlayer`, `VideoPlayer` (with WebVTT thumbnails, chapters, captions, PiP, and screenshot capture), `Waveform`, `Equalizer`, `Tracklist`, `Setlist`, `Lyrics`, `AlbumArt`, `Discography`, `Knob`
- **Actions & Inputs:** `Button`, `Input`, `Textarea`, `Select`, `Combobox`, `DatePicker`, `Calendar`, `Slider`, `Switch`, `FileUpload`
- **Layout & Surfaces:** `Card`, `PosterFrame`, `PosterHeader`, `PosterField`, `ChannelList`, `ChannelRow`, `Backdrop`, `StageRuler`, `ZineCard`, `Breadcrumb`, `NavRibbon`, `Tabs`, `Accordion`, `Table`
- **Overlays & Menus:** `Dialog`, `Drawer`, `DropdownMenu`, `Tooltip`
- **Feedback & Display:** `Badge`, `ReactionBar`, `Avatar`, `AvatarGroup`, `Alert`, `Toaster` / `toast`, `EmptyState`, `ProgressBar`, `SubmitButton` / `Spinner` / `LoadingState`, `Kbd`, `Label`

Core audio primitives (`CassettePlayer`, `Vinyl`, `Waveform`, `Equalizer`, `Tracklist`, `Lyrics`, `Knob`) are 100% presentational and engine-agnostic — pair them with [`@rekodo/player`](../player) for headless audio/video/HLS/DASH playback, or wire them to HTML5 `<audio>`, Howler.js, Tone.js, or the Web Audio API.

## License

Apache-2.0 © 2026 Kur Zagin / Rekodo
