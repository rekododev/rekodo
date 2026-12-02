import type {
  AudioTrackInfo,
  QualityLevel,
  StreamingAdapter,
  StreamingAdapterContext,
} from "../types";
import type {
  DashJsModuleLike,
  DashJsPlayerLike,
  HlsJsConstructorLike,
  HlsJsInstanceLike,
} from "./types";

const HLS_EXT_RE = /\.m3u8($|\?)/i;
const DASH_EXT_RE = /\.mpd($|\?)/i;

export function isHlsSource(src: string, type?: string): boolean {
  if (
    type &&
    (type.includes("mpegurl") || type.includes("vnd.apple.mpegurl"))
  ) {
    return true;
  }
  return HLS_EXT_RE.test(src);
}

export function isDashSource(src: string, type?: string): boolean {
  if (type && type.includes("dash+xml")) return true;
  return DASH_EXT_RE.test(src);
}

/**
 * Native HLS adapter for browsers with built-in HLS support (Safari, iOS, macOS).
 */
export function createNativeHlsAdapter(): StreamingAdapter {
  return {
    name: "native-hls",
    canPlay(src, type) {
      if (!isHlsSource(src, type)) return false;
      if (typeof document === "undefined") return false;
      const probe = document.createElement("video");
      return (
        probe.canPlayType("application/vnd.apple.mpegurl") !== "" ||
        probe.canPlayType("application/x-mpegURL") !== ""
      );
    },
    attach(media, src) {
      media.src = src;
      media.load();
    },
    detach(media) {
      media.removeAttribute("src");
      media.load();
    },
  };
}

/**
 * BYO `hls.js` streaming adapter. Pass the `Hls` class from `hls.js` so
 * `@rekodo/player` stays zero-dependency and works with any `hls.js` version.
 *
 * @example
 * ```ts
 * import Hls from "hls.js";
 * import { createHlsJsAdapter } from "@rekodo/player/streaming";
 *
 * const player = createVideoPlayer({
 *   streamingAdapters: [createHlsJsAdapter(Hls)],
 * });
 * ```
 */
export function createHlsJsAdapter(
  HlsClass: HlsJsConstructorLike,
  config?: Record<string, unknown>
): StreamingAdapter {
  let instance: HlsJsInstanceLike | null = null;
  let lastContext: StreamingAdapterContext | null = null;

  const formatLevels = (hls: HlsJsInstanceLike): QualityLevel[] => {
    const levels = hls.levels ?? [];
    return levels.map((lvl, idx) => ({
      id: idx,
      label:
        lvl.name ||
        (lvl.height ? `${lvl.height}p` : lvl.bitrate ? `${Math.round(lvl.bitrate / 1000)} kbps` : `Level ${idx}`),
      bitrate: lvl.bitrate,
      width: lvl.width,
      height: lvl.height,
    }));
  };

  const formatAudioTracks = (hls: HlsJsInstanceLike): AudioTrackInfo[] => {
    const tracks = hls.audioTracks ?? [];
    return tracks.map((t) => ({
      id: String(t.id),
      label: t.name || `Track ${t.id}`,
      language: t.lang,
      active: hls.audioTrack === t.id,
    }));
  };

  return {
    name: "hls.js",
    canPlay(src, type) {
      return isHlsSource(src, type) && HlsClass.isSupported();
    },
    attach(media, src, context) {
      this.detach(media);
      lastContext = context;
      const hls = new HlsClass(config);
      instance = hls;

      const manifestParsedEvent =
        HlsClass.Events?.MANIFEST_PARSED ?? "hlsManifestParsed";
      const levelSwitchedEvent =
        HlsClass.Events?.LEVEL_SWITCHED ?? "hlsLevelSwitched";
      const audioTracksUpdatedEvent =
        HlsClass.Events?.AUDIO_TRACKS_UPDATED ?? "hlsAudioTracksUpdated";
      const audioTrackSwitchedEvent =
        HlsClass.Events?.AUDIO_TRACK_SWITCHED ?? "hlsAudioTrackSwitched";
      const errorEvent = HlsClass.Events?.ERROR ?? "hlsError";

      hls.on(manifestParsedEvent, () => {
        context.onQualitiesChange(formatLevels(hls), hls.currentLevel);
        context.onAudioTracksChange(formatAudioTracks(hls));
      });

      hls.on(levelSwitchedEvent, () => {
        context.onQualitiesChange(formatLevels(hls), hls.currentLevel);
      });

      hls.on(audioTracksUpdatedEvent, () => {
        context.onAudioTracksChange(formatAudioTracks(hls));
      });

      hls.on(audioTrackSwitchedEvent, () => {
        context.onAudioTracksChange(formatAudioTracks(hls));
      });

      hls.on(errorEvent, (_ev: unknown, data: unknown) => {
        const errData = (data ?? {}) as { fatal?: boolean; details?: string; type?: string };
        if (errData.fatal) {
          context.onError({
            code: "STREAMING_ERROR",
            message: errData.details || errData.type || "Fatal HLS streaming error",
            recoverable: errData.type === "networkError",
            cause: data,
          });
        }
      });

      hls.loadSource(src);
      hls.attachMedia(media);
    },
    detach() {
      if (instance) {
        instance.detachMedia();
        instance.destroy();
        instance = null;
      }
      lastContext = null;
    },
    setQuality(levelId) {
      if (!instance) return;
      instance.currentLevel = levelId;
    },
    setAudioTrack(trackId) {
      if (!instance) return;
      const id = Number(trackId);
      if (Number.isFinite(id)) {
        instance.audioTrack = id;
        lastContext?.onAudioTracksChange(formatAudioTracks(instance));
      }
    },
    destroy() {
      if (instance) {
        instance.destroy();
        instance = null;
      }
      lastContext = null;
    },
  };
}

/**
 * BYO `dashjs` streaming adapter. Pass the `dashjs` module so
 * `@rekodo/player` stays zero-dependency.
 */
export function createDashJsAdapter(
  dashjs: DashJsModuleLike,
  settings?: Record<string, unknown>
): StreamingAdapter {
  let player: DashJsPlayerLike | null = null;
  let lastContext: StreamingAdapterContext | null = null;

  const syncQualities = () => {
    if (!player || !lastContext) return;
    if (player.getRepresentationsByType) {
      const reps = player.getRepresentationsByType("video") ?? [];
      const qualities: QualityLevel[] = reps.map((r, idx) => {
        const bitrate =
          r.bandwidth ?? (r.bitrateInKbit ? Math.round(r.bitrateInKbit * 1000) : undefined);
        return {
          id: r.index ?? idx,
          label: r.height
            ? `${r.height}p`
            : bitrate
              ? `${Math.round(bitrate / 1000)} kbps`
              : `Level ${idx + 1}`,
          bitrate,
          width: r.width,
          height: r.height,
        };
      });
      const currentRep = player.getCurrentRepresentationForType?.("video");
      const current = currentRep?.index ?? -1;
      lastContext.onQualitiesChange(qualities, current);
      return;
    }

    const list = player.getBitrateInfoListFor?.("video") ?? [];
    const qualities: QualityLevel[] = list.map((b) => ({
      id: b.qualityIndex,
      label: b.height ? `${b.height}p` : `${Math.round(b.bitrate / 1000)} kbps`,
      bitrate: b.bitrate,
      width: b.width,
      height: b.height,
    }));
    const current = player.getQualityFor?.("video") ?? -1;
    lastContext.onQualitiesChange(qualities, current);
  };

  const syncAudioTracks = () => {
    if (!player || !lastContext) return;
    const tracks = player.getTracksFor?.("audio") ?? [];
    const current = player.getCurrentTrackFor?.("audio");
    const mapped: AudioTrackInfo[] = tracks.map((t, idx) => ({
      id: String(t.id ?? t.index ?? idx),
      label: t.labels?.[0]?.text || t.lang || `Audio ${idx + 1}`,
      language: t.lang,
      active: current ? current.id === t.id && current.index === t.index : idx === 0,
    }));
    lastContext.onAudioTracksChange(mapped);
  };

  return {
    name: "dash.js",
    canPlay(src, type) {
      return isDashSource(src, type);
    },
    attach(media, src, context) {
      this.detach(media);
      lastContext = context;
      const instance = dashjs.MediaPlayer().create();
      player = instance;

      if (settings && instance.updateSettings) {
        instance.updateSettings(settings);
      }

      instance.on?.("streamInitialized", () => {
        syncQualities();
        syncAudioTracks();
      });

      instance.on?.("qualityChangeRendered", () => {
        syncQualities();
      });

      instance.on?.("error", (ev: unknown) => {
        context.onError({
          code: "STREAMING_ERROR",
          message: "DASH streaming error",
          recoverable: true,
          cause: ev,
        });
      });

      instance.initialize(media, src, false);
    },
    detach() {
      if (player) {
        player.reset();
        player.destroy?.();
        player = null;
      }
      lastContext = null;
    },
    setQuality(levelId) {
      if (!player) return;
      if (levelId < 0) {
        player.updateSettings?.({
          streaming: { abr: { autoSwitchBitrate: { video: true } } },
        });
      } else {
        player.updateSettings?.({
          streaming: { abr: { autoSwitchBitrate: { video: false } } },
        });
        if (player.setRepresentationForTypeByIndex) {
          player.setRepresentationForTypeByIndex("video", levelId, true);
        } else {
          player.setQualityFor?.("video", levelId, true);
        }
      }
    },
    setAudioTrack(trackId) {
      if (!player) return;
      const tracks = player.getTracksFor?.("audio") ?? [];
      const found = tracks.find(
        (t, idx) => String(t.id ?? t.index ?? idx) === trackId
      );
      if (found) {
        player.setCurrentTrack?.(found);
        syncAudioTracks();
      }
    },
    destroy() {
      if (player) {
        player.reset();
        player.destroy?.();
        player = null;
      }
      lastContext = null;
    },
  };
}
