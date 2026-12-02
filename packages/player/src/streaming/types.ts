import type { StreamingAdapter } from "../types";

export interface HlsJsLevel {
  bitrate?: number;
  width?: number;
  height?: number;
  name?: string;
  attrs?: Record<string, string>;
}

export interface HlsJsAudioTrack {
  id: number;
  name: string;
  lang?: string;
}

export interface HlsJsInstanceLike {
  loadSource(url: string): void;
  attachMedia(media: HTMLMediaElement): void;
  detachMedia(): void;
  destroy(): void;
  on(event: string, listener: (...args: unknown[]) => void): void;
  off?(event: string, listener: (...args: unknown[]) => void): void;
  levels?: HlsJsLevel[];
  currentLevel: number;
  audioTracks?: HlsJsAudioTrack[];
  audioTrack: number;
}

export interface HlsJsConstructorLike {
  isSupported(): boolean;
  Events?: Record<string, string>;
  new (config?: Record<string, unknown>): HlsJsInstanceLike;
}

export interface DashJsBitrateInfo {
  qualityIndex: number;
  bitrate: number;
  width?: number;
  height?: number;
}

export interface DashJsMediaInfo {
  id?: string;
  index?: number;
  lang?: string;
  labels?: Array<{ text?: string }>;
}

export interface DashJsRepresentation {
  id?: string;
  index?: number;
  bitrateInKbit?: number;
  bandwidth?: number;
  width?: number;
  height?: number;
}

export interface DashJsPlayerLike {
  initialize(view?: HTMLMediaElement, source?: string, autoPlay?: boolean): void;
  attachSource?(url: string): void;
  reset(): void;
  destroy?(): void;
  on?(event: string, listener: (...args: unknown[]) => void): void;
  getBitrateInfoListFor?(type: "video" | "audio"): DashJsBitrateInfo[];
  getQualityFor?(type: "video" | "audio"): number;
  setQualityFor?(type: "video" | "audio", value: number, forceReplace?: boolean): void;
  getRepresentationsByType?(type: "video" | "audio"): DashJsRepresentation[];
  getCurrentRepresentationForType?(type: "video" | "audio"): DashJsRepresentation | null;
  setRepresentationForTypeByIndex?(
    type: "video" | "audio",
    index: number,
    forceReplace?: boolean
  ): void;
  updateSettings?(settings: Record<string, unknown>): void;
  getTracksFor?(type: "audio" | "video"): DashJsMediaInfo[];
  getCurrentTrackFor?(type: "audio" | "video"): DashJsMediaInfo | null;
  setCurrentTrack?(track: DashJsMediaInfo): void;
}

export interface DashJsModuleLike {
  MediaPlayer(): { create(): DashJsPlayerLike };
}

export type { StreamingAdapter };
