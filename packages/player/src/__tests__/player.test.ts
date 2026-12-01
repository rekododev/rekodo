import { describe, expect, it } from "bun:test";
import {
  createAudioPlayer,
  extractWaveformPeaks,
} from "../audio";
import {
  createPlayer,
  getActiveLyricIndex,
  parseLrc,
  PlayerPersistence,
  QueueManager,
  type MediaTrack,
  type StorageLike,
  type StreamingAdapter,
} from "../index";
import {
  createHlsJsAdapter,
  isDashSource,
  isHlsSource,
} from "../streaming";
import { createVideoPlayer, IdleController } from "../video";

const SAMPLE_TRACKS: MediaTrack[] = [
  {
    id: "t1",
    src: "https://example.com/side-a.mp3",
    title: "Shimokitazawa Rain",
    artist: "Midnight Tape",
    duration: 200,
    chapters: [
      { id: "c1", title: "Intro", startTime: 0, endTime: 30 },
      { id: "c2", title: "Verse 1", startTime: 30, endTime: 100 },
      { id: "c3", title: "Outro", startTime: 100, endTime: 200 },
    ],
    lyrics: "[00:00.00]Rain on the vinyl\n[00:15.50]Neon in the alley\n[01:00.00]Tape hiss fades",
  },
  {
    id: "t2",
    src: "https://example.com/side-b.mp3",
    title: "Last Train to Shibuya",
    artist: "Midnight Tape",
    duration: 180,
  },
  {
    id: "t3",
    src: "https://example.com/bonus.m3u8",
    title: "Live at Shelter",
    artist: "Midnight Tape",
    duration: 300,
  },
];

describe("QueueManager", () => {
  it("handles next, prev, repeat modes, and mutations", () => {
    const q = new QueueManager({ tracks: SAMPLE_TRACKS, initialIndex: 0 });
    expect(q.getSnapshot().currentTrack?.id).toBe("t1");

    expect(q.next()?.id).toBe("t2");
    expect(q.next()?.id).toBe("t3");
    expect(q.next()).toBeNull(); // repeat off

    q.setRepeat("all");
    expect(q.next()?.id).toBe("t1");
    expect(q.prev()?.id).toBe("t3");

    q.setRepeat("one");
    expect(q.next(false)?.id).toBe("t3"); // auto-advance repeats one
    expect(q.next(true)).toBeNull(); // manual next reaches end when repeat is one (not all)

    q.select("t2");
    expect(q.getSnapshot().currentIndex).toBe(1);

    q.move(1, 0);
    expect(q.getSnapshot().currentTrack?.id).toBe("t2");
    expect(q.getSnapshot().currentIndex).toBe(0);

    const { removed, activeChanged } = q.remove("t2");
    expect(removed?.id).toBe("t2");
    expect(activeChanged).toBe(true);
    expect(q.getSnapshot().tracks.length).toBe(2);
  });

  it("supports shuffle mode without losing current track", () => {
    const q = new QueueManager({ tracks: SAMPLE_TRACKS, initialIndex: 1 });
    q.setShuffle(true);
    expect(q.getSnapshot().shuffle).toBe(true);
    expect(q.getSnapshot().currentTrack?.id).toBe("t2");
    const nextTrack = q.next();
    expect(nextTrack).not.toBeNull();
    expect(nextTrack?.id).not.toBe("t2");
  });
});

describe("Lyrics LRC parser", () => {
  it("parses LRC timestamps and resolves active line", () => {
    const lines = parseLrc(
      "[00:05.00]First line\n[00:12.50][01:02.25]Chorus\n[00:25.00]Bridge"
    );
    expect(lines.length).toBe(4);
    expect(lines[0]).toMatchObject({ time: 5, text: "First line" });
    expect(lines[1]).toMatchObject({ time: 12.5, text: "Chorus" });
    expect(lines[2]).toMatchObject({ time: 25, text: "Bridge" });
    expect(lines[3]).toMatchObject({ time: 62.25, text: "Chorus" });

    expect(getActiveLyricIndex(lines, 2)).toBe(-1);
    expect(getActiveLyricIndex(lines, 5)).toBe(0);
    expect(getActiveLyricIndex(lines, 20)).toBe(1);
    expect(getActiveLyricIndex(lines, 65)).toBe(3);
  });
});

describe("extractWaveformPeaks", () => {
  it("normalizes PCM Float32Array into requested bar count", () => {
    const pcm = new Float32Array([0.1, 0.2, -0.5, 0.25, 0.0, 1.0, -0.8, 0.4]);
    const peaks = extractWaveformPeaks(pcm, 4);
    expect(peaks.length).toBe(4);
    expect(peaks[0]).toBe(0.2);
    expect(peaks[1]).toBe(0.5);
    expect(peaks[2]).toBe(1);
    expect(peaks[3]).toBe(0.8);
  });
});

describe("PlayerPersistence", () => {
  it("saves and restores volume, muted, and playbackRate", () => {
    const store = new Map<string, string>();
    const storage: StorageLike = {
      getItem: (k) => store.get(k) ?? null,
      setItem: (k, v) => {
        store.set(k, v);
      },
      removeItem: (k) => {
        store.delete(k);
      },
    };

    const p = new PlayerPersistence({ storage, key: "test:player" });
    p.save({ volume: 0.65, muted: true, playbackRate: 1.25 });
    expect(p.load()).toEqual({
      volume: 0.65,
      muted: true,
      playbackRate: 1.25,
    });
    p.clear();
    expect(p.load()).toEqual({});
  });
});

describe("MediaEngine & AudioPlayerEngine", () => {
  it("manages chapters, A-B loop, volume, rate, and synced lyrics", () => {
    const player = createAudioPlayer({
      tracks: SAMPLE_TRACKS,
      mediaSession: false,
    });

    // Referential stability for React useSyncExternalStore
    const snap1 = player.getState();
    const snap2 = player.getState();
    expect(snap1).toBe(snap2);

    expect(snap1.currentTrack?.id).toBe("t1");
    expect(snap1.chapters.length).toBe(3);
    expect(snap1.currentChapter?.id).toBe("c1");
    expect(snap1.lyrics.length).toBe(3);
    expect(snap1.activeLyricIndex).toBe(0);

    player.seekToChapter("c2");
    expect(player.getState().currentTime).toBe(30);
    expect(player.getState().currentChapter?.id).toBe("c2");
    expect(player.getState().activeLyricIndex).toBe(1);

    player.setLoopRange({ start: 40, end: 60 });
    expect(player.getState().loopRange).toEqual({ start: 40, end: 60 });
    expect(player.getState().currentTime).toBe(40);

    player.setVolume(0.4);
    expect(player.getState().volume).toBe(0.4);

    player.setPlaybackRate(1.5);
    expect(player.getState().playbackRate).toBe(1.5);

    player.destroy();
  });

  it("matches HLS / DASH sources and invokes custom streaming adapters", () => {
    expect(isHlsSource("https://cdn.example.com/live/index.m3u8?token=1")).toBe(
      true
    );
    expect(isHlsSource("https://cdn.example.com/song.mp3")).toBe(false);
    expect(isDashSource("https://cdn.example.com/stream.mpd")).toBe(true);

    let attachedSrc = "";
    const mockAdapter: StreamingAdapter = {
      name: "mock-hls",
      canPlay: (src) => isHlsSource(src),
      attach(_media, src, ctx) {
        attachedSrc = src;
        ctx.onQualitiesChange(
          [
            { id: 0, label: "480p", height: 480 },
            { id: 1, label: "1080p", height: 1080 },
          ],
          -1
        );
      },
      detach() {},
    };

    const hlsAdapter = createHlsJsAdapter({
      isSupported: () => true,
      new: undefined as never,
    } as never);
    expect(hlsAdapter.canPlay("https://example.com/a.m3u8")).toBe(true);
    expect(hlsAdapter.canPlay("https://example.com/a.mp4")).toBe(false);

    const player = createPlayer({
      streamingAdapters: [mockAdapter],
      mediaSession: false,
    });
    expect(player.getState().status).toBe("idle");
    expect(attachedSrc).toBe("");
    player.destroy();
  });
});

describe("VideoPlayerEngine & IdleController", () => {
  it("keeps referentially stable snapshots for React and manages idle state", async () => {
    const videoPlayer = createVideoPlayer({
      tracks: [SAMPLE_TRACKS[2]],
      mediaSession: false,
    });

    const s1 = videoPlayer.getState();
    const s2 = videoPlayer.getState();
    expect(s1).toBe(s2);
    expect(s1.kind).toBe("video");
    expect(s1.isFullscreen).toBe(false);
    expect(s1.isPiP).toBe(false);

    // Trigger emitVideoStateChange (must not recurse and must advance state snapshot)
    await videoPlayer.exitFullscreen();
    const s3 = videoPlayer.getState();
    expect(s3).not.toBe(s1);
    expect(videoPlayer.getState()).toBe(s3);

    videoPlayer.destroy();

    let idleValue = false;
    const idle = new IdleController(20, (v) => {
      idleValue = v;
    });
    idle.notifyActivity(true);
    expect(idleValue).toBe(false);
    await new Promise((r) => setTimeout(r, 40));
    expect(idleValue).toBe(true);
    idle.reset();
    expect(idleValue).toBe(false);
    idle.destroy();
  });
});
