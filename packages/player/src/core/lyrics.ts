import type { LyricLine } from "../types";

const LRC_TIMESTAMP_RE = /\[(\d{1,2}):(\d{2})(?:\.(\d{1,3}))?\]/g;

/**
 * Parses standard LRC synced lyrics text into `LyricLine[]` compatible with `@rekodo/react`'s `<Lyrics />`.
 * Supports multiple timestamps per line (e.g. `[00:12.00][01:04.50]Chorus line`).
 */
export function parseLrc(lrc: string): LyricLine[] {
  const lines: LyricLine[] = [];
  const rawLines = lrc.split(/\r?\n/);

  for (const raw of rawLines) {
    const trimmed = raw.trim();
    if (!trimmed) continue;

    const timestamps: number[] = [];
    let match: RegExpExecArray | null;
    LRC_TIMESTAMP_RE.lastIndex = 0;

    while ((match = LRC_TIMESTAMP_RE.exec(trimmed)) !== null) {
      const minutes = Number(match[1]);
      const seconds = Number(match[2]);
      const fracRaw = match[3] ?? "0";
      const millis =
        fracRaw.length === 1
          ? Number(fracRaw) * 100
          : fracRaw.length === 2
            ? Number(fracRaw) * 10
            : Number(fracRaw);
      timestamps.push(minutes * 60 + seconds + millis / 1000);
    }

    if (timestamps.length === 0) continue;

    const text = trimmed.replace(LRC_TIMESTAMP_RE, "").trim();
    if (!text) continue;

    for (const time of timestamps) {
      lines.push({
        id: `lrc-${time.toFixed(3)}-${lines.length}`,
        time,
        text,
      });
    }
  }

  lines.sort((a, b) => (a.time ?? 0) - (b.time ?? 0));
  return lines;
}

/**
 * Returns the index of the latest lyric line whose `time <= currentTime`, or `-1` if none match.
 */
export function getActiveLyricIndex(
  lines: LyricLine[],
  currentTime: number
): number {
  let active = -1;
  for (let i = 0; i < lines.length; i++) {
    const t = lines[i].time;
    if (t !== undefined && t <= currentTime) {
      active = i;
    }
  }
  return active;
}
