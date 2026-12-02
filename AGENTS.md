# AGENTS.md — Rekodo

Guidance for AI coding agents working with **Rekodo** (both when building apps using `@rekodo/react` / `@rekodo/player` and when contributing to the `packages/` and `web/` repositories).

---

## What is Rekodo?

**Rekodo** is a nocturnal, audio-first UI library and headless media engine shaped by vinyl kissaten, late-night cassette culture, and underground live houses.

- **UI Package:** `@rekodo/react` (`v0.1.6`) — 46 React 18/19 components built on Tailwind CSS v4, `tailwind-variants`, and `@radix-ui/react-slot`.
- **Styles entry:** `@rekodo/react/styles.css`
- **Headless Player Package:** `@rekodo/player` (`v0.0.4`) — zero-dependency audio & video playback engine with subpath exports:
  - `@rekodo/player` — Core `MediaEngine`, `QueueManager`, chapters/segments, A-B loop, LRC lyrics parser, Media Session API, persistence, keyboard shortcuts.
  - `@rekodo/player/audio` — `createAudioPlayer()`, Web Audio `AudioAnalyser`, `extractWaveformPeaks()` / `extractPeaksFromUrl()`.
  - `@rekodo/player/video` — `createVideoPlayer()`, Fullscreen, Picture-in-Picture, WebVTT `TextTrack` captions, auto-idle controller.
  - `@rekodo/player/streaming` — BYO adapters: `createHlsJsAdapter(Hls)`, `createNativeHlsAdapter()`, `createDashJsAdapter(dashjs)` (supports dashjs v4 & v5).
  - `@rekodo/player/react` — Tear-free React 18/19 hooks (`PlayerProvider`, `usePlayerContext`, `usePlayerState`, `useAudioPlayer`, `useVideoPlayer`, `useAudioAnalyser`, `useKeyboardShortcuts`).
- **Audio & media model:** Core audio primitives (`CassettePlayer`, `Vinyl`, `Waveform`, `Equalizer`, `Tracklist`, `Lyrics`, `Knob`) are 100% presentational & engine-agnostic — they accept controlled props (`isPlaying` / `isSpinning`, `progress`, `currentTime`, `onPlayPause`, `onSeek`) and never bundle an audio engine. Higher-level decks (`AudioPlayer`, `VideoPlayer`) support standalone HTML5 playback when `src` is provided as well as full controlled mode paired with `@rekodo/player`. `VideoPlayer` supports 6 accents (`violet`, `amber`, `rose`, `emerald`, `sky`, `zinc`), WebVTT `thumbnails` scrub previews, `chapters`, `subtitles` + caption scaling, `audioTracks`, `qualities`, `isPiP`, `crossOrigin`, and `enableScreenshot`.

---

## Using Rekodo in an App

### 1. Install & Import
```bash
bun add @rekodo/react
bun add @rekodo/player   # Optional headless audio/video playback engine
# or: npm install @rekodo/react @rekodo/player
```

Import the stylesheet once at your app entry point:
```tsx
import "@rekodo/react/styles.css";
import { CassettePlayer, VideoPlayer, Waveform, Setlist } from "@rekodo/react";
import { useAudioPlayer, useVideoPlayer } from "@rekodo/player/react";
```

### 2. Core Rules for Agents Generating UI
- **Always import `"@rekodo/react/styles.css"`** (or the theme tokens) so `--rkd-*` CSS variables and `@keyframes rkd-eq-bar` work.
- **Keep components controlled & engine-agnostic:** Prefer `@rekodo/player/react` (`useAudioPlayer`, `useVideoPlayer`, `useAudioAnalyser`, `useKeyboardShortcuts`) — or the user's own HTML5/Howler/Tone engine — to drive `isPlaying`, `isSpinning` (on `Vinyl`), `progress` (`0..1`), `duration` (seconds), `currentTime` (seconds), and callbacks (`onPlayPause`, `onSeek`, `onSelectTrack`).
- **For adaptive video streaming (HLS/DASH):** Pass `streamingAdapters: [createHlsJsAdapter(Hls), createNativeHlsAdapter()]` (or `createDashJsAdapter(dashjs)`) to `useVideoPlayer()` and forward `ref={video.containerRef}` and `videoRef={video.videoRef}` to `<VideoPlayer />`.
- **Respect the color restraint rule (see `DESIGN.md`):**
  - Default to a **monochrome dark canvas** (`bg-black`, `bg-zinc-950`, `border-zinc-800/80`, `text-white` / `text-zinc-400`) with a **single restrained accent** (`accent="violet"`).
  - **Do NOT mix `rose` (red) and `violet` together** on the same screen unless the user explicitly asks for a gig-poster red accent. When using `ChannelRow`, `ReactionBar`, or `Badge` in lists, prefer `zinc` + `violet` over rainbow multi-color rows.
- **Prefer real Rekodo primitives over raw divs:**
  - Audio & media playback: `CassettePlayer`, `Vinyl`, `AudioPlayer`, `VideoPlayer`, `Waveform`, `Equalizer`, `Tracklist`, `Lyrics`, `Knob`, `Slider` (`variant="fader"`).
  - Live shows & physical releases: `Setlist`, `Discography`, `AlbumArt` (`variant="sleeve" | "jewel" | "poster"`), `ZineCard`, `PosterFrame`, `PosterHeader`, `PosterField`.
  - Artist pages & navigation: `NavRibbon`, `ChannelList` + `ChannelRow`, `Breadcrumb` (`variant="station" | "alley"`), `StageRuler`, `ReactionBar`.
  - Standard UI: `Button`, `Badge`, `Card`, `Tabs`, `Accordion`, `Dialog`, `Drawer`, `DropdownMenu`, `Input`, `Textarea`, `Select`, `Combobox`, `DatePicker` / `Calendar`, `Switch`, `Table`, `Toaster` / `toast`, `Tooltip`, `Avatar` / `AvatarGroup`, `Kbd`, `Label`, `ProgressBar`, `SubmitButton`, `Spinner`, `LoadingState`, `EmptyState`, `FileUpload`, `Alert`, `Backdrop`.

### 3. Available AI Documentation Endpoints
When hosted on the docs site:
- `/llms.txt` — Compact index of all guides, `@rekodo/player` docs, and 46 UI components.
- `/llms-full.txt` — Complete single-file Markdown documentation with `@rekodo/player` guides, usage examples, theme tokens, and prop tables.
- `/DESIGN.md` — Visual design system, tokens, typography, and aesthetic rules.
- `/AGENTS.md` — This file.
- `/docs/agent-skills` — Portable Agent Skill guide (`skills/rekodo/SKILL.md`).

---

## Contributing to Rekodo

### Repository Structure
- `packages/` — Workspace repo for published npm packages:
  - `packages/react/` — Core React component library (`@rekodo/react`) (`src/components/*`, `src/theme/tokens.css`, `src/index.ts`).
  - `packages/player/` — Headless audio/video playback engine (`@rekodo/player`) (`src/core/*`, `src/audio/*`, `src/video/*`, `src/streaming/*`, `src/react/*`).
  - `skills/rekodo/` — Portable Agent Skill (`SKILL.md` + `references/recipes.md`).
- `web/` — Standalone Astro + React docs & playground website (`@rekodo/docs`):
  - `src/pages/docs/*.astro` — UI component & AI docs.
  - `src/pages/docs/player/*.astro` — `@rekodo/player` docs.
  - `src/pages/player/*.astro` — Interactive Audio & Video (HLS + thumbnails + captions) playgrounds.
  - `scripts/generate-llms.ts` — Generates `public/llms.txt`, `public/llms-full.txt`, and syncs `AGENTS.md` / `DESIGN.md`.

### Commands
```bash
# Inside packages/
bun install                  # Install workspace dependencies
bun run build                # Build @rekodo/react & @rekodo/player (tsup)
bun run typecheck            # Typecheck all packages

# Inside web/
bun install                  # Install docs site dependencies
bun run dev                  # Start Astro dev server
bun run generate:llms        # Regenerate public/llms.txt & public/llms-full.txt
bun run build                # Regenerate llms files (prebuild) + build Astro site
```

### Adding or Updating a Component
1. Create or update `packages/packages/react/src/components/<name>/` and export from `packages/packages/react/src/index.ts`.
2. Add or update its demo in `web/src/components/demos/` and doc page in `web/src/pages/docs/<name>.astro` (with `usageCode` and `props` array so `generate-llms.ts` indexes it automatically), and register it in `web/src/layouts/DocsLayout.astro` + `web/src/pages/docs/components.astro`.
3. Keep `AGENTS.md` (in both `packages/` and `web/`) and `packages/skills/rekodo/SKILL.md` in sync.
4. Run `bun run typecheck && bun run build` in `packages/`, and `bun run build` in `web/`.
