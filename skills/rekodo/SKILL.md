---
name: rekodo
description: Build nocturnal, audio-first React interfaces with Rekodo (CassettePlayer, Vinyl, AudioPlayer, VideoPlayer, Waveform, Setlist, Discography, AlbumArt, Lyrics, ZineCard, and accessible Tailwind Variants primitives). Use when creating music apps, artist pages, record label catalogs, live-house setlists, or dark audio dashboards with @rekodo/react.
---

# Rekodo Skill

Use this skill whenever the user wants to build, style, or debug React UI using **Rekodo** (`@rekodo/react`).

---

## 1. Setup Checklist

1. Install the package:
   ```bash
   bun add @rekodo/react
   ```
2. Import the base stylesheet **once** at the app root (e.g., `main.tsx`, `layout.tsx`, or `global.css`):
   ```tsx
   import "@rekodo/react/styles.css";
   ```
3. Ensure dark mode is active (`class="dark"` on `<html>` and `bg-black text-zinc-50` on `<body>`).

---

## 2. Visual & Aesthetic Rules (Follow Strictly)

- **Monochrome dark foundation + single muted accent:** Build 90% of the UI with `bg-black`, `bg-zinc-950`, hairline `border-zinc-800/80`, `text-white`, and `text-zinc-400`. Use `accent="violet"` as the single accent for active playback, waveforms, switches, and active tabs.
- **Never mix red (`rose`) and `violet` on the same page.** Only use `accent="rose"`, `Button variant="poster"`, or `Badge variant="live"` if the user explicitly requests a crimson gig-poster theme (and avoid violet in that view).
- **Avoid rainbow lists:** In `ChannelRow` lists or `Accordion` groups, use `accent="zinc"` for neutral rows and `accent="violet"` for the primary highlight.
- **Readable typography:** Use clean normal-case `Geist` headings (`font-semibold` / `font-bold`, `tracking-tight`) and `Geist Mono` (`font-mono`) for musical metadata (BPM, tuning, catalog numbers, timestamps, audio formats).
- **Generous breathing room:** Give audio hardware frames `p-6 sm:p-8` padding and space major sections cleanly (`space-y-16` to `space-y-28`). Never cram 5+ unrelated widgets into a single box.

---

## 3. Component Selection Map

| Need | Rekodo Component(s) | Key Props |
| :--- | :--- | :--- |
| Analog tape deck | `CassettePlayer` | `title`, `artist`, `side` (`"A" \| "B"`), `isPlaying`, `progress` (`0..1`), `duration`, `accent="violet"`, `onPlayPause`, `onFlipSide`, `onSeek` |
| Spinning vinyl record | `Vinyl` | `isSpinning`, `size` (`"xs" \| "sm" \| "md" \| "lg" \| "xl"`), `showTonearm`, `cover` |
| All-in-one vinyl deck | `AudioPlayer` | `track` (`{ title, artist, cover?, src?, format?, bitrate?, duration? }`), `variant` (`"inline" \| "square" \| "compact" \| "floating"`), `showTonearm`, `repeatMode`, `shuffle`, `onPlayChange` |
| Minimalist video player | `VideoPlayer` | `variant` (`"flat" \| "cinema" \| "crt"`), `accent="violet"`, `src`, `poster`, `title`, `meta`, `isPlaying`, `progress`, `onPlayPause`, `onSeek` |
| Audio scrubber | `Waveform` | `variant` (`"bars" \| "mirror" \| "curve" \| "steps"`), `accent="violet"`, `progress` (`0..1`), `duration`, `showTime`, `onSeek` |
| Frequency bars | `Equalizer` | `isPlaying`, `bars`, `size` (`"sm" \| "default" \| "lg"`), `color="violet"` |
| Track queue | `Tracklist` | `tracks`, `activeTrackId`, `isPlaying`, `onSelectTrack`, `title`, `showCover`, `showFormat` |
| Synced / bilingual lyrics | `Lyrics` | `mode` (`"synced" \| "sheet"`), `lines`, `currentTime`, `accent="violet"`, `onSelectLine` |
| Live gig setlist | `Setlist` | `entries`, `encore`, `activeId`, `isPlaying`, `venue`, `date`, `variant="stage"`, `accent="violet"`, `tape` |
| Release catalog | `Discography`, `NavRibbon` | `Discography`: `layout` (`"grid" \| "list"`), `artVariant="sleeve"`, `releases`, `accent="violet"`; `NavRibbon`: `items`, `value`, `onValueChange`, `variant` (`"pill" \| "sharp"`) |
| Physical packaging | `AlbumArt` | `variant` (`"sleeve" \| "jewel" \| "poster"`), `size` (`"sm" \| "md" \| "lg" \| "full"`), `vinylPeek`, `catalogNumber`, `format`, `isPlaying` |
| Liner notes / quotes | `ZineCard` | `referenceTitle`, `quote`, `authorName`, `authorMeta`, `timestamp`, `accent="violet"`, `rounded` |
| Gig-flyer framing | `PosterFrame`, `PosterHeader`, `PosterField` | `accent` (`"violet" \| "rose"`), `corners`, `rail`, `eyebrow`, `title`, `rule`, `index`, `label` |
| Artist links | `ChannelList`, `ChannelRow` | `accent` (`"violet" \| "zinc"`), `category`, `title`, `subtitle`, `icon`, `href`, `external` |
| Section divider / reactions | `StageRuler`, `ReactionBar` | `StageRuler`: `title`, `accent`, `pulse`, `meta`; `ReactionBar`: `reactions`, `activeIds`, `onToggle` |
| Studio controls | `Knob`, `Slider` | `Knob`: `value`, `onValueChange`, `min`, `max`, `label`; `Slider`: `variant="fader"` |
| Wayfinding | `Breadcrumb` | `variant` (`"station" \| "alley"`), `items` |
| Searchable / creatable dropdown | `Combobox` | `options`, `value`/`onValueChange`, `multiple`, `values`/`onValuesChange`, `creatable`, `onCreateOption`, `clearable`, `accent` |
| Date & range picker | `DatePicker`, `Calendar` | `mode` (`"single" \| "range"`), `value`/`onValueChange`, `range`/`onRangeChange`, `minDate`, `maxDate`, `fromYear`, `toYear`, `locale`, `accent` |
| Core UI primitives | `Button`, `Badge`, `Card`, `Tabs`, `Accordion`, `Dialog`, `Drawer`, `DropdownMenu`, `Input`, `Textarea`, `Select`, `Combobox`, `DatePicker`, `Calendar`, `Switch`, `Table`, `Toaster`/`toast`, `Tooltip`, `Avatar`/`AvatarGroup`, `Kbd`, `EmptyState`, `FileUpload`, `Alert`, `Backdrop` | Accessible custom React + Tailwind Variants APIs (`Button` supports `asChild` via `@radix-ui/react-slot`) |

---

## 4. Audio Engine Rule

Core Rekodo audio primitives (`CassettePlayer`, `Vinyl`, `Waveform`, `Equalizer`, `Tracklist`, `Lyrics`, `Knob`) are **100% presentational**. Never expect them to decode or play audio internally — hold `isPlaying`, `currentTime`, and `duration` in React state (or a custom hook wrapping HTML5 `<audio>`, Howler.js, or Web Audio API) and pass derived `progress = duration > 0 ? currentTime / duration : 0` into the components. Higher-level `AudioPlayer` and `VideoPlayer` decks optionally play native HTML5 `<audio>` / `<video>` when `src` is provided (`VideoPlayer` also supports full controlled/engine-agnostic mode).

---

## 5. Page Recipes

For complete copy-pasteable compositions (Listening Room, Live Stage page, Artist Catalog page, and HTML5 `<audio>` wiring), read [references/recipes.md](references/recipes.md).
