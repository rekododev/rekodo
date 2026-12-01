# Rekodo — Page & Audio Wiring Recipes

Reference compositions for building clean, authentic Rekodo interfaces.

---

## 1. Wiring HTML5 `<audio>` to Rekodo Decks

All Rekodo audio primitives are controlled. Keep a single audio state hook and pass `isPlaying`, `progress` (`0..1`), `duration`, and `onSeek` to `CassettePlayer`, `Vinyl`, `Waveform`, `Equalizer`, and `Lyrics`:

```tsx
import { useEffect, useRef, useState } from "react";

export function useAudioDeck(src: string) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    const audio = new Audio(src);
    audioRef.current = audio;

    const onTime = () => setCurrentTime(audio.currentTime);
    const onMeta = () => setDuration(audio.duration || 0);
    const onEnded = () => setIsPlaying(false);

    audio.addEventListener("timeupdate", onTime);
    audio.addEventListener("loadedmetadata", onMeta);
    audio.addEventListener("ended", onEnded);

    return () => {
      audio.pause();
      audio.removeEventListener("timeupdate", onTime);
      audio.removeEventListener("loadedmetadata", onMeta);
      audio.removeEventListener("ended", onEnded);
    };
  }, [src]);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      audio.play();
      setIsPlaying(true);
    } else {
      audio.pause();
      setIsPlaying(false);
    }
  };

  const seek = (progress: number) => {
    const audio = audioRef.current;
    if (!audio || !duration) return;
    const next = Math.max(0, Math.min(1, progress)) * duration;
    audio.currentTime = next;
    setCurrentTime(next);
  };

  const progress = duration > 0 ? currentTime / duration : 0;

  return { isPlaying, currentTime, duration, progress, togglePlay, seek };
}
```

---

## 2. Listening Room (Cassette + Waveform + Tracklist / Lyrics)

```tsx
import { useState } from "react";
import {
  CassettePlayer,
  Equalizer,
  Lyrics,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Tracklist,
  Waveform,
  type LyricLine,
  type TracklistItem,
} from "@rekodo/react";

export function ListeningRoom({
  tracks,
  lyrics,
}: {
  tracks: TracklistItem[];
  lyrics: LyricLine[];
}) {
  const [activeId, setActiveId] = useState(tracks[0]?.id ?? "");
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0.25);
  const [side, setSide] = useState<"A" | "B">("A");
  const duration = 228;
  const active = tracks.find((t) => t.id === activeId) ?? tracks[0];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 overflow-hidden rounded-xl border border-zinc-800/80 bg-zinc-950">
      <div className="lg:col-span-5 flex flex-col justify-between gap-6 border-b lg:border-b-0 lg:border-r border-zinc-800/80 bg-black/40 p-6 sm:p-8">
        <div className="flex items-center justify-between">
          <span className="font-mono text-xs text-zinc-500">SIDE {side}</span>
          <Equalizer isPlaying={isPlaying} bars={5} size="sm" color="violet" />
        </div>

        <CassettePlayer
          title={active.title}
          artist={active.artist}
          side={side}
          accent="violet"
          isPlaying={isPlaying}
          progress={progress}
          duration={duration}
          onPlayPause={() => setIsPlaying((p) => !p)}
          onFlipSide={() => setSide((s) => (s === "A" ? "B" : "A"))}
          onSeek={setProgress}
        />
      </div>

      <div className="lg:col-span-7 flex flex-col gap-6 p-6 sm:p-8">
        <div className="rounded-lg border border-zinc-800/80 bg-black/50 p-4">
          <Waveform
            variant="mirror"
            accent="violet"
            progress={progress}
            duration={duration}
            showTime
            onSeek={setProgress}
          />
        </div>

        <Tabs defaultValue="tracks">
          <TabsList>
            <TabsTrigger value="tracks">Tracklist</TabsTrigger>
            <TabsTrigger value="lyrics">Lyrics</TabsTrigger>
          </TabsList>
          <TabsContent value="tracks" className="pt-4">
            <Tracklist
              tracks={tracks}
              activeTrackId={activeId}
              isPlaying={isPlaying}
              onSelectTrack={(track) => {
                setActiveId(track.id);
                setIsPlaying(true);
              }}
              showCover={false}
            />
          </TabsContent>
          <TabsContent value="lyrics" className="pt-4">
            <Lyrics
              mode="synced"
              accent="violet"
              currentTime={progress * duration}
              lines={lyrics}
              onSelectLine={(line) => {
                if (line.time !== undefined) setProgress(line.time / duration);
              }}
            />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
```

---

## 3. Live Stage Setlist + Liner Notes

```tsx
import { useState } from "react";
import { AlbumArt, Setlist, ZineCard, type SetlistEntry } from "@rekodo/react";

export function LiveStageSection({
  entries,
  encore,
}: {
  entries: SetlistEntry[];
  encore: SetlistEntry[];
}) {
  const [activeId, setActiveId] = useState(entries[0]?.id ?? "");

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-7">
        <Setlist
          title="SHIMOKITA NIGHTS TOUR"
          venue="SHELTER · SHIMOKITAZAWA"
          date="2026.11.30 · 20:00"
          variant="stage"
          accent="violet"
          tape
          activeId={activeId}
          isPlaying
          entries={entries}
          encore={encore}
          onSelectEntry={(entry) => setActiveId(entry.id)}
        />
      </div>

      <div className="lg:col-span-5 flex flex-col gap-6">
        <ZineCard
          referenceTitle="Chazawa-dori Midnight Echoes"
          quote="A record born between last call and the first train."
          authorName="Mina Takahashi"
          authorMeta="Shelter Sound Engineer"
          authorFallback="MT"
          timestamp="SIDE A · 2026"
          accent="violet"
        />
        <div className="flex justify-center rounded-xl border border-zinc-800/80 bg-zinc-950 p-6">
          <AlbumArt
            variant="sleeve"
            size="sm"
            src="/album-chazawa-rain.jpg"
            alt="Album sleeve"
            title="Midnight Echoes"
            subtitle="Yoru no Machi"
            catalogNumber="SMK-024"
            format="LP"
            vinylPeek
          />
        </div>
      </div>
    </div>
  );
}
```

---

## 4. Artist Catalog & Discography

```tsx
import { useState } from "react";
import {
  ChannelList,
  ChannelRow,
  Discography,
  NavRibbon,
  StageRuler,
  type DiscographyRelease,
} from "@rekodo/react";

export function ArtistCatalog({
  releases,
}: {
  releases: DiscographyRelease[];
}) {
  const [filter, setFilter] = useState("all");
  const [activeId, setActiveId] = useState(releases[0]?.id ?? "");

  const filtered =
    filter === "all"
      ? releases
      : releases.filter((r) => r.type.toLowerCase() === filter);

  return (
    <div className="space-y-10">
      <StageRuler
        title="DISCOGRAPHY"
        accent="violet"
        meta={`${releases.length} RELEASES`}
      />

      <NavRibbon
        value={filter}
        onValueChange={setFilter}
        variant="sharp"
        accent="violet"
        bordered
        items={[
          { value: "all", label: "All", count: releases.length },
          { value: "lp", label: "LP" },
          { value: "ep", label: "EP" },
          { value: "cassette", label: "Cassette" },
        ]}
      />

      <Discography
        releases={filtered}
        layout="grid"
        artVariant="sleeve"
        accent="violet"
        activeId={activeId}
        onSelectRelease={(release) => setActiveId(release.id)}
      />

      <ChannelList className="border border-zinc-800/80">
        <ChannelRow
          href="https://bandcamp.com"
          accent="violet"
          category="Releases"
          title="Bandcamp"
          subtitle="Lossless FLAC & Vinyl Pressings"
          external
        />
        <ChannelRow
          href="https://open.spotify.com"
          accent="zinc"
          category="Streaming"
          title="Spotify"
          subtitle="Full Catalog & Live Sessions"
          external
        />
      </ChannelList>
    </div>
  );
}
```
