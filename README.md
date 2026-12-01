# Rekodo

> Nocturnal UI for indie music & culture — a presentational, audio-first component library born from vinyl kissaten, cassette culture, and underground live houses.

## Philosophy
Shaped by late-night alleys and vinyl listening bars, Rekodo pairs sharp dark contrast with tactile music artifacts (`Vinyl`, `Tracklist`, `Equalizer`, `Knob`, `AudioPlayer`, `CassettePlayer`, `VideoPlayer`) — without noisy fake telemetry or visual clutter. Core audio primitives are presentational and engine-agnostic, built on accessible React (`@radix-ui/react-slot` for `Button` polymorphism) and Tailwind Variants.

## Monorepo Structure
- `packages/react`: The core React component library (`@rekodo/react`) distributed to NPM.
- `packages/react-native`: (Upcoming) React Native component library (`@rekodo/react-native`).
- `apps/docs`: Interactive documentation & component showcase (`@rekodo/docs`, Astro + React).
- `skills/rekodo`: Portable Agent Skill for coding agents.

## Getting Started
```bash
# Install dependencies
bun install

# Start docs site
bun run dev

# Build library
bun run build
```

## License
Apache-2.0 © 2026 Kur Zagin / Rekodo

