/**
 * Extracts `barCount` normalized peak amplitudes (0..1) from a decoded `AudioBuffer`
 * (or raw Float32Array PCM channel data) for rendering in `<Waveform peaks={...} />`.
 */
export function extractWaveformPeaks(
  source: AudioBuffer | Float32Array,
  barCount = 64
): number[] {
  const count = Math.max(1, Math.floor(barCount));
  const channelData =
    source instanceof Float32Array ? source : source.getChannelData(0);

  if (channelData.length === 0) {
    return new Array<number>(count).fill(0);
  }

  const blockSize = Math.max(1, Math.floor(channelData.length / count));
  const rawPeaks: number[] = new Array<number>(count);
  let maxPeak = 0;

  for (let i = 0; i < count; i++) {
    const start = i * blockSize;
    const end =
      i === count - 1
        ? channelData.length
        : Math.min(channelData.length, start + blockSize);
    let peak = 0;
    for (let j = start; j < end; j++) {
      const abs = Math.abs(channelData[j]);
      if (abs > peak) peak = abs;
    }
    rawPeaks[i] = peak;
    if (peak > maxPeak) maxPeak = peak;
  }

  const normalizer = maxPeak > 0 ? maxPeak : 1;
  return rawPeaks.map((p) => Number((p / normalizer).toFixed(3)));
}

/**
 * Fetches an audio URL, decodes it with Web Audio API, and extracts normalized waveform peaks (0..1).
 */
export async function extractPeaksFromUrl(
  url: string,
  barCount = 64,
  signal?: AbortSignal
): Promise<number[]> {
  const AudioCtx =
    typeof window !== "undefined"
      ? window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext
      : undefined;

  if (!AudioCtx) {
    throw new Error("Web Audio API is not available in this environment");
  }

  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error(`Failed to fetch audio (${response.status})`);
  }
  const arrayBuffer = await response.arrayBuffer();
  const ctx = new AudioCtx();
  try {
    const audioBuffer = await ctx.decodeAudioData(arrayBuffer);
    return extractWaveformPeaks(audioBuffer, barCount);
  } finally {
    await ctx.close().catch(() => {});
  }
}
