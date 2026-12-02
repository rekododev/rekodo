# Rekodo

> Nocturnal UI for indie music & culture — a presentational, audio-first component library born from vinyl kissaten, cassette culture, and underground live houses.

## Philosophy
Shaped by late-night alleys and vinyl listening bars, Rekodo pairs sharp dark contrast with tactile music artifacts (`Vinyl`, `Tracklist`, `Equalizer`, `Knob`, `AudioPlayer`, `CassettePlayer`, `VideoPlayer`) — without noisy fake telemetry or visual clutter. Core audio primitives are presentational and engine-agnostic, built on accessible React (`@radix-ui/react-slot` for `Button` polymorphism) and Tailwind Variants.

## Monorepo Structure
- `packages/react`: The core React component library (`@rekodo/react`) distributed to npm.
- `packages/player`: Headless, zero-dependency audio & video playback engine (`@rekodo/player`) with HLS/DASH streaming adapters, Web Audio analyser, and React hooks.
- `skills/rekodo`: Portable Agent Skill (`SKILL.md` + recipes) for coding agents.

## Getting Started
```bash
# Install dependencies
bun install

# Typecheck all packages
bun run typecheck

# Build @rekodo/react and @rekodo/player
bun run build
```

## License
Apache-2.0 © 2026 Kur Zagin / Rekodo

