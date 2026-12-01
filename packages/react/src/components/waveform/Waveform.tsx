import * as React from "react";
import { cn } from "../../theme/utils";

export type WaveformAccent = "violet" | "rose" | "emerald" | "amber" | "zinc";
export type WaveformVariant = "bars" | "mirror" | "curve" | "steps";

const DEFAULT_PEAKS = [
  0.22, 0.35, 0.58, 0.42, 0.76, 0.91, 0.64, 0.48, 0.82, 0.95, 0.71, 0.52,
  0.38, 0.67, 0.88, 0.79, 0.44, 0.31, 0.55, 0.73, 0.92, 0.84, 0.61, 0.46,
  0.69, 0.85, 0.97, 0.74, 0.53, 0.39, 0.62, 0.78, 0.66, 0.49, 0.34, 0.57,
  0.81, 0.93, 0.68, 0.45, 0.32, 0.51, 0.72, 0.63, 0.41, 0.29, 0.38, 0.24,
];

const ACCENT_STYLES: Record<
  WaveformAccent,
  {
    active: string;
    hover: string;
    glow: string;
    needle: string;
    svgActive: string;
    svgHover: string;
    svgInactive: string;
  }
> = {
  violet: {
    active: "bg-violet-500",
    hover: "bg-violet-400/60",
    glow: "shadow-[0_0_12px_rgba(139,92,246,0.35)]",
    needle: "bg-violet-400 border-violet-300 shadow-[0_0_8px_rgba(167,139,250,0.8)]",
    svgActive: "#8b5cf6",
    svgHover: "#a78bfa",
    svgInactive: "currentColor",
  },
  rose: {
    active: "bg-rose-500",
    hover: "bg-rose-400/60",
    glow: "shadow-[0_0_12px_rgba(244,63,94,0.35)]",
    needle: "bg-rose-400 border-rose-300 shadow-[0_0_8px_rgba(251,113,133,0.8)]",
    svgActive: "#f43f5e",
    svgHover: "#fb7185",
    svgInactive: "currentColor",
  },
  emerald: {
    active: "bg-emerald-500",
    hover: "bg-emerald-400/60",
    glow: "shadow-[0_0_12px_rgba(16,185,129,0.35)]",
    needle: "bg-emerald-400 border-emerald-300 shadow-[0_0_8px_rgba(52,211,153,0.8)]",
    svgActive: "#10b981",
    svgHover: "#34d198",
    svgInactive: "currentColor",
  },
  amber: {
    active: "bg-amber-500",
    hover: "bg-amber-400/60",
    glow: "shadow-[0_0_12px_rgba(245,158,11,0.35)]",
    needle: "bg-amber-400 border-amber-300 shadow-[0_0_8px_rgba(251,191,36,0.8)]",
    svgActive: "#f59e0b",
    svgHover: "#fbbf24",
    svgInactive: "currentColor",
  },
  zinc: {
    active: "bg-zinc-200 dark:bg-zinc-100",
    hover: "bg-zinc-400/60",
    glow: "shadow-[0_0_8px_rgba(255,255,255,0.2)]",
    needle: "bg-white border-zinc-300 shadow-[0_0_8px_rgba(255,255,255,0.6)]",
    svgActive: "#f4f4f5",
    svgHover: "#a1a1aa",
    svgInactive: "currentColor",
  },
};

function formatTime(seconds: number): string {
  const clamped = Math.max(0, Math.floor(seconds));
  const m = Math.floor(clamped / 60);
  const s = clamped % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

/** Builds an organic SVG path connecting top peaks and bottom mirrored peaks using Catmull-Rom or cubic Bezier */
function buildCurvePaths(peaks: number[], width = 1000, height = 100) {
  if (peaks.length === 0) return { fillPath: "", strokePath: "" };
  const step = width / (peaks.length - 1);
  const midY = height / 2;

  // Upper coordinates
  const topPoints = peaks.map((p, i) => {
    const amp = Math.min(1, Math.max(0.04, p));
    const x = i * step;
    const y = midY - amp * (midY - 4);
    return { x, y };
  });

  // Lower coordinates (mirrored)
  const bottomPoints = peaks.map((p, i) => {
    const amp = Math.min(1, Math.max(0.04, p));
    const x = i * step;
    const y = midY + amp * (midY - 4) * 0.75; // subtle bottom dampening for organic aesthetic
    return { x, y };
  });

  // Helper for smooth Bezier curve through points
  const getCurve = (pts: { x: number; y: number }[]) => {
    let d = `M ${pts[0].x.toFixed(2)},${pts[0].y.toFixed(2)}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)];
      const p1 = pts[i];
      const p2 = pts[i + 1];
      const p3 = pts[Math.min(pts.length - 1, i + 2)];

      const cp1x = p1.x + (p2.x - p0.x) / 6;
      const cp1y = p1.y + (p2.y - p0.y) / 6;
      const cp2x = p2.x - (p3.x - p1.x) / 6;
      const cp2y = p2.y - (p3.y - p1.y) / 6;

      d += ` C ${cp1x.toFixed(2)},${cp1y.toFixed(2)} ${cp2x.toFixed(2)},${cp2y.toFixed(2)} ${p2.x.toFixed(2)},${p2.y.toFixed(2)}`;
    }
    return d;
  };

  const topCurve = getCurve(topPoints);
  const reversedBottom = [...bottomPoints].reverse();
  const bottomCurve = getCurve(reversedBottom);

  // Closed organic blob/ribbon
  const fillPath = `${topCurve} L ${reversedBottom[0].x.toFixed(2)},${reversedBottom[0].y.toFixed(2)} ${bottomCurve.replace(/^M [^ ]+ /, "L ")} Z`;

  return {
    topCurve,
    bottomCurve,
    fillPath,
  };
}

export interface WaveformProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  /** Normalized amplitude peaks between 0 and 1. */
  peaks?: number[];
  /** Playback progress between 0 and 1. */
  progress?: number;
  /** Callback fired when the user clicks, drags, or uses arrow keys to seek. */
  onSeek?: (progress: number) => void;
  /** Active bar / line color accent. */
  accent?: WaveformAccent;
  /** Layout style:
   * - "bars": centered rounded bars with organic depth
   * - "mirror": dual-sided mirrored reflection with baseline gap
   * - "curve": fluid vector spline waveform
   * - "steps": retro stepped audio-meter blocks
   */
  variant?: WaveformVariant;
  /** Height of the waveform area in pixels. */
  height?: number;
  /** Optional total duration in seconds (enables time readout). */
  duration?: number;
  /** Displays current / total time below the waveform when duration is provided. */
  showTime?: boolean;
  /** Shows a precision playhead line scrubbing across the wave. */
  showNeedle?: boolean;
  /** Adds a soft vintage tape-head glow around played waveforms. */
  glow?: boolean;
  /** Disables seeking interaction. */
  disabled?: boolean;
}

export const Waveform = React.forwardRef<HTMLDivElement, WaveformProps>(
  (
    {
      className,
      peaks = DEFAULT_PEAKS,
      progress = 0,
      onSeek,
      accent = "violet",
      variant = "bars",
      height = 56,
      duration,
      showTime = false,
      showNeedle = true,
      glow = false,
      disabled = false,
      ...props
    },
    ref
  ) => {
    const trackRef = React.useRef<HTMLDivElement>(null);
    const [hoverProgress, setHoverProgress] = React.useState<number | null>(null);
    const [isDragging, setIsDragging] = React.useState(false);

    const clampedProgress = Math.min(1, Math.max(0, progress));
    const isInteractive = Boolean(onSeek) && !disabled;
    const accentStyle = ACCENT_STYLES[accent] ?? ACCENT_STYLES.violet;

    const getProgressFromClientX = (clientX: number) => {
      const rect = trackRef.current?.getBoundingClientRect();
      if (!rect || rect.width === 0) return 0;
      return Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    };

    const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
      if (!isInteractive) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      setIsDragging(true);
      const next = getProgressFromClientX(e.clientX);
      onSeek?.(next);
    };

    const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
      if (!isInteractive) return;
      const next = getProgressFromClientX(e.clientX);
      setHoverProgress(next);
      if (isDragging) {
        onSeek?.(next);
      }
    };

    const handlePointerUp = () => {
      if (isDragging) setIsDragging(false);
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (!isInteractive) return;
      if (e.key === "ArrowRight" || e.key === "ArrowUp") {
        e.preventDefault();
        onSeek?.(Math.min(1, clampedProgress + 0.05));
      } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
        e.preventDefault();
        onSeek?.(Math.max(0, clampedProgress - 0.05));
      } else if (e.key === "Home") {
        e.preventDefault();
        onSeek?.(0);
      } else if (e.key === "End") {
        e.preventDefault();
        onSeek?.(1);
      }
    };

    // Calculate curve paths if variant is "curve"
    const curveData = React.useMemo(() => {
      if (variant !== "curve") return null;
      return buildCurvePaths(peaks, 1000, 100);
    }, [peaks, variant]);

    const activePercent = clampedProgress * 100;
    const hoverPercent = hoverProgress !== null ? hoverProgress * 100 : null;

    return (
      <div ref={ref} className={cn("w-full select-none", className)} {...props}>
        <div
          ref={trackRef}
          role={isInteractive ? "slider" : "img"}
          tabIndex={isInteractive ? 0 : undefined}
          aria-label="Audio waveform"
          aria-valuemin={isInteractive ? 0 : undefined}
          aria-valuemax={isInteractive ? 100 : undefined}
          aria-valuenow={isInteractive ? Math.round(clampedProgress * 100) : undefined}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={() => {
            setHoverProgress(null);
            setIsDragging(false);
          }}
          onKeyDown={handleKeyDown}
          style={{ height }}
          className={cn(
            "group relative flex w-full items-center overflow-hidden rounded-md border border-zinc-200/60 dark:border-zinc-800/80 bg-zinc-950/40 p-2 sm:p-3 backdrop-blur-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-violet-500/60",
            glow && accentStyle.glow,
            isInteractive && "cursor-pointer",
            disabled && "opacity-50 pointer-events-none"
          )}
        >
          {/* Subtle background guide line */}
          <div className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 h-px bg-zinc-800/40" />

          {/* CURVE VARIANT */}
          {variant === "curve" && curveData && (
            <div className="relative h-full w-full">
              <svg
                viewBox="0 0 1000 100"
                preserveAspectRatio="none"
                className="h-full w-full overflow-visible"
              >
                <defs>
                  {/* Clip for played segment */}
                  <clipPath id="played-clip">
                    <rect x="0" y="0" width={`${activePercent}%`} height="100" />
                  </clipPath>
                  {/* Clip for hover ghost segment */}
                  {hoverPercent !== null && hoverPercent > activePercent && (
                    <clipPath id="hover-clip">
                      <rect
                        x={`${activePercent}%`}
                        y="0"
                        width={`${hoverPercent - activePercent}%`}
                        height="100"
                      />
                    </clipPath>
                  )}
                  {/* Gradient fill */}
                  <linearGradient id="curve-played-grad" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor={accentStyle.svgActive} stopOpacity="0.45" />
                    <stop offset="50%" stopColor={accentStyle.svgActive} stopOpacity="0.1" />
                    <stop offset="100%" stopColor={accentStyle.svgActive} stopOpacity="0.3" />
                  </linearGradient>
                  <linearGradient id="curve-unplayed-grad" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#71717a" stopOpacity="0.15" />
                    <stop offset="50%" stopColor="#27272a" stopOpacity="0.05" />
                    <stop offset="100%" stopColor="#71717a" stopOpacity="0.1" />
                  </linearGradient>
                </defs>

                {/* Base unplayed path */}
                <path
                  d={curveData.fillPath}
                  fill="url(#curve-unplayed-grad)"
                  stroke="#52525b"
                  strokeWidth="1.25"
                  className="text-zinc-600 transition-colors"
                />

                {/* Hover preview fill */}
                {hoverPercent !== null && hoverPercent > activePercent && (
                  <path
                    d={curveData.fillPath}
                    fill={accentStyle.svgHover}
                    fillOpacity="0.2"
                    stroke={accentStyle.svgHover}
                    strokeWidth="1.5"
                    clipPath="url(#hover-clip)"
                  />
                )}

                {/* Played active path */}
                <path
                  d={curveData.fillPath}
                  fill="url(#curve-played-grad)"
                  stroke={accentStyle.svgActive}
                  strokeWidth="1.75"
                  clipPath="url(#played-clip)"
                />
              </svg>
            </div>
          )}

          {/* BARS, MIRROR, OR STEPS VARIANTS */}
          {variant !== "curve" && (
            <div className="relative flex h-full w-full items-center justify-between gap-[2px] sm:gap-[3px]">
              {peaks.map((rawPeak, idx) => {
                const amp = Math.min(1, Math.max(0.06, rawPeak));
                const barRatio = (idx + 0.5) / peaks.length;
                const isPlayed = barRatio <= clampedProgress;
                const isHoverFill =
                  hoverProgress !== null &&
                  !isPlayed &&
                  barRatio <= hoverProgress &&
                  hoverProgress > clampedProgress;

                const barColorClass = isPlayed
                  ? accentStyle.active
                  : isHoverFill
                  ? accentStyle.hover
                  : "bg-zinc-800/80 hover:bg-zinc-700/80";

                // Mirror variant
                if (variant === "mirror") {
                  const upperH = Math.max(4, Math.round(amp * (height - 16) * 0.65));
                  const lowerH = Math.max(2, Math.round(amp * (height - 16) * 0.28));
                  return (
                    <div
                      key={idx}
                      className="flex h-full flex-1 flex-col justify-center gap-[2px]"
                    >
                      <div className="flex flex-[0.7] items-end">
                        <span
                          style={{ height: upperH }}
                          className={cn(
                            "w-full rounded-t-[2px] transition-all duration-150",
                            barColorClass,
                            isPlayed && "shadow-[0_0_6px_rgba(255,255,255,0.15)]"
                          )}
                        />
                      </div>
                      <div className="flex flex-[0.3] items-start">
                        <span
                          style={{ height: lowerH }}
                          className={cn(
                            "w-full rounded-b-[2px] opacity-40 transition-all duration-150",
                            barColorClass
                          )}
                        />
                      </div>
                    </div>
                  );
                }

                // Steps variant (quantized block meter)
                if (variant === "steps") {
                  const numBlocks = 6;
                  const activeBlocks = Math.ceil(amp * numBlocks);
                  return (
                    <div
                      key={idx}
                      className="flex h-full flex-1 flex-col-reverse justify-center gap-[2px]"
                    >
                      {Array.from({ length: numBlocks }).map((_, blockIdx) => {
                        const blockLit = blockIdx < activeBlocks;
                        if (!blockLit) return <div key={blockIdx} className="h-1 w-full opacity-0" />;
                        return (
                          <span
                            key={blockIdx}
                            className={cn(
                              "h-1 w-full rounded-[1px] transition-all duration-100",
                              isPlayed
                                ? accentStyle.active
                                : isHoverFill
                                ? accentStyle.hover
                                : "bg-zinc-800"
                            )}
                          />
                        );
                      })}
                    </div>
                  );
                }

                // Standard organic bars
                const barHeight = Math.max(4, Math.round(amp * (height - 16)));
                return (
                  <div key={idx} className="flex h-full flex-1 items-center">
                    <span
                      style={{ height: barHeight }}
                      className={cn(
                        "w-full rounded-full transition-all duration-150",
                        barColorClass,
                        isPlayed && "shadow-[0_0_6px_rgba(255,255,255,0.1)]"
                      )}
                    />
                  </div>
                );
              })}
            </div>
          )}

          {/* Precision Needle / Playhead Indicator */}
          {showNeedle && (
            <div
              style={{ left: `${activePercent}%` }}
              className="pointer-events-none absolute inset-y-0 -translate-x-1/2 flex flex-col items-center justify-between py-1 transition-[left] duration-75"
            >
              <div
                className={cn(
                  "h-1.5 w-1.5 rotate-45 border",
                  accentStyle.needle
                )}
              />
              <div
                className={cn(
                  "w-[1.5px] flex-1 opacity-90",
                  accentStyle.active
                )}
              />
              <div
                className={cn(
                  "h-1.5 w-1.5 rotate-45 border",
                  accentStyle.needle
                )}
              />
            </div>
          )}

          {/* Hover timestamp tooltip */}
          {hoverProgress !== null && duration !== undefined && isInteractive && (
            <div
              style={{ left: `${hoverProgress * 100}%` }}
              className="pointer-events-none absolute -top-8 -translate-x-1/2 rounded-md border border-zinc-700/80 bg-zinc-950/95 px-2 py-0.5 font-mono text-[10px] font-semibold tabular-nums text-zinc-100 shadow-xl backdrop-blur-sm"
            >
              {formatTime(hoverProgress * duration)}
            </div>
          )}
        </div>

        {/* Optional Time Readout */}
        {showTime && duration !== undefined && (
          <div className="mt-2.5 flex items-center justify-between font-mono text-[11px] tabular-nums text-zinc-400">
            <span className="flex items-center gap-1.5">
              <span className={cn("inline-block h-1.5 w-1.5 rounded-full", accentStyle.active)} />
              <span>{formatTime(clampedProgress * duration)}</span>
            </span>
            <span className="text-zinc-500">{formatTime(duration)}</span>
          </div>
        )}
      </div>
    );
  }
);

Waveform.displayName = "Waveform";
