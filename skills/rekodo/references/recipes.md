# Rekodo — Page & Audio/Video Wiring Recipes

Reference compositions for building clean, authentic Rekodo interfaces with `@rekodo/react` and `@rekodo/player`.

---

## 0. Wiring `@rekodo/player` (Audio + HLS Video)

### Audio Engine (`useAudioPlayer` + `useAudioAnalyser`)

```tsx
import { AudioPlayer, Lyrics, Tracklist, Waveform } from "@rekodo/react";
import {
  useAudioAnalyser,
  useAudioPlayer,
  useKeyboardShortcuts,
} from "@rekodo/player/react";
import type { MediaTrack } from "@rekodo/player";

export function HeadlessAudioDeck({ tracks }: { tracks: MediaTrack[] }) {
  const audio = useAudioPlayer({
    tracks,
    analyser: true,
    persist: true,
  });

  useKeyboardShortcuts(audio.player);
  const levels = useAudioAnalyser(audio.player, { bars: 12, fps: 30 });

  return (
    <div className="space-y-6">
      <AudioPlayer
        variant="inline"
        showTonearm
        repeatMode={audio.repeat}
        shuffle={audio.shuffle}
        onRepeatModeChange={audio.setRepeat}
        onShuffleChange={audio.setShuffle}
        onNext={() => void audio.next()}
        onPrev={() => void audio.prev()}
        onPlayChange={(playing) => (playing ? void audio.play() : audio.pause())}
        track={{
          title: audio.currentTrack?.title ?? "",
          artist: audio.currentTrack?.artist ?? "",
          cover: audio.currentTrack?.artwork,
          format: audio.currentTrack?.format,
          duration: audio.duration,
        }}
      />
      <Waveform progress={audio.progress} onSeek={audio.seekProgress} accent="violet" />
      <Tracklist
        tracks={audio.tracks.map((t) => ({
          id: t.id,
          title: t.title ?? "Untitled",
          artist: t.artist ?? "",
          duration: "03:00",
        }))}
        activeTrackId={audio.currentTrack?.id}
        isPlaying={audio.isPlaying}
        onSelectTrack={(t) => void audio.select(t.id, true)}
      />
      <Lyrics
        lines={audio.lyrics}
        activeIndex={audio.activeLyricIndex}
        currentTime={audio.currentTime}
        onSelectLine={(line) => line.time !== undefined && audio.seek(line.time)}
      />
    </div>
  );
}
```

### HLS Video Monitor (`useVideoPlayer` + `VideoPlayer`)

```tsx
import Hls from "hls.js";
import { VideoPlayer } from "@rekodo/react";
import { useKeyboardShortcuts, useVideoPlayer } from "@rekodo/player/react";
import { createHlsJsAdapter, createNativeHlsAdapter } from "@rekodo/player/streaming";

export function HlsVideoMonitor() {
  const video = useVideoPlayer({
    streamingAdapters: [createHlsJsAdapter(Hls), createNativeHlsAdapter()],
    tracks: [
      {
        id: "archive-reel",
        src: "/video/sprite-fight/master.m3u8",
        type: "application/vnd.apple.mpegurl",
        poster: "/video/sprite-fight/poster.webp",
        title: "Sprite Fright — Blender Studio",
        chapters: [
          { id: "opening", title: "01 / Opening", startTime: 0, endTime: 17 },
          { id: "snail", title: "02 / Mr. Snail", startTime: 17, endTime: 45 },
        ],
        textTracks: [
          {
            src: "/video/sprite-fight/subs/english.vtt",
            label: "English",
            srclang: "en",
            kind: "subtitles",
            default: true,
          },
        ],
      },
    ],
  });

  useKeyboardShortcuts(video.player, { seekStep: 1 });

  return (
    <VideoPlayer
      ref={video.containerRef}
      videoRef={video.videoRef}
      poster="/video/sprite-fight/poster.webp"
      thumbnails="/video/sprite-fight/thumbnails.vtt"
      title={video.currentTrack?.title}
      variant="flat"
      accent="violet"
      isPlaying={video.isPlaying}
      currentTime={video.currentTime}
      duration={video.duration}
      buffered={video.bufferedProgress * video.duration}
      volume={video.volume}
      muted={video.muted}
      playbackRate={video.playbackRate}
      loop={video.repeat === "one"}
      isFullscreen={video.isFullscreen}
      isPiP={video.isPiP}
      chapters={video.chapters}
      subtitles={video.textTracks.map((t) => ({
        id: t.index,
        label: t.label,
        language: t.language,
      }))}
      activeSubtitle={video.activeTextTrackIndex >= 0 ? video.activeTextTrackIndex : null}
      audioTracks={video.audioTracks}
      activeAudioTrack={video.audioTracks.find((t) => t.active)?.id}
      onPlayPause={() => void video.toggle()}
      onSeek={video.seek}
      onVolumeChange={video.setVolume}
      onMuteToggle={video.toggleMute}
      onPlaybackRateChange={video.setPlaybackRate}
      onLoopChange={(loop) => video.setRepeat(loop ? "one" : "off")}
      onPipToggle={() => void video.togglePiP()}
      onAudioTrackChange={video.setAudioTrack}
      onSubtitleChange={(id) =>
        id === null ? video.disableTextTracks() : video.setTextTrack(Number(id))
      }
      onFullscreenToggle={() => void video.toggleFullscreen()}
    />
  );
}
```

---

## 1. Wiring Raw HTML5 `<audio>` to Rekodo Decks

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
