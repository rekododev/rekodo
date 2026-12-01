import * as React from "react";
import { cn } from "../../theme/utils";
import { Slider } from "../slider";

export type CassetteAccent = "rose" | "violet" | "amber";

const ACCENT_STRIP: Record<CassetteAccent, string> = {
  rose: "bg-rose-600",
  violet: "bg-violet-600",
  amber: "bg-amber-500",
};

const ACCENT_TEXT: Record<CassetteAccent, string> = {
  rose: "text-rose-500",
  violet: "text-violet-400",
  amber: "text-amber-400",
};

const ACCENT_PLAY_BTN: Record<CassetteAccent, string> = {
  rose: "bg-rose-600 text-white hover:bg-rose-500 border-rose-500",
  violet: "bg-violet-600 text-white hover:bg-violet-500 border-violet-500",
  amber: "bg-amber-500 text-black hover:bg-amber-400 border-amber-400",
};

function formatTime(seconds: number): string {
  const clamped = Math.max(0, Math.floor(seconds));
  const m = Math.floor(clamped / 60);
  const s = clamped % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function TapeReel({
  spinning,
  tapeFill,
}: {
  spinning: boolean;
  /** 0..1 relative amount of wound tape around this spool */
  tapeFill: number;
}) {
  const outerRadius = 19 + Math.round(tapeFill * 13);

  return (
    <div className="relative flex h-16 w-16 items-center justify-center">
      {/* Wound magnetic tape spool */}
      <span
        aria-hidden="true"
        style={{
          width: `${outerRadius * 2}px`,
          height: `${outerRadius * 2}px`,
        }}
        className="absolute rounded-full bg-zinc-900 border border-zinc-700/70 transition-all duration-300"
      />
      {/* Rotating toothed hub */}
      <svg
        viewBox="0 0 40 40"
        style={{
          animation: spinning ? "spin 2.4s linear infinite" : "none",
        }}
        className="relative z-10 h-9 w-9 text-zinc-200"
      >
        <circle
          cx="20"
          cy="20"
          r="15"
          fill="#18181b"
          stroke="currentColor"
          strokeWidth="2"
        />
        <circle cx="20" cy="20" r="6" fill="#09090b" stroke="currentColor" strokeWidth="1.5" />
        {/* 6 sprocket teeth */}
        {[0, 60, 120, 180, 240, 300].map((deg) => (
          <rect
            key={deg}
            x="18.5"
            y="8"
            width="3"
            height="5"
            rx="0.5"
            fill="currentColor"
            transform={`rotate(${deg} 20 20)`}
          />
        ))}
      </svg>
    </div>
  );
}

export interface CassettePlayerProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  /** Tape or album title printed on the label. */
  title: string;
  /** Artist or label name. */
  artist?: string;
  /** Current cassette side ("A" or "B"). */
  side?: "A" | "B";
  /** Tape specification stamp (e.g. "C-60 · TYPE II"). */
  tapeType?: string;
  /** Spins the dual reels and toggles Play/Pause button state. */
  isPlaying?: boolean;
  /** Playback progress from 0 to 1 (shifts wound tape thickness between reels). */
  progress?: number;
  /** Total side duration in seconds. */
  duration?: number;
  /** Label stripe and active play button accent color. */
  accent?: CassetteAccent;
  onPlayPause?: () => void;
  onRewind?: () => void;
  onFastForward?: () => void;
  onFlipSide?: () => void;
  onSeek?: (progress: number) => void;
}

export const CassettePlayer = React.forwardRef<HTMLDivElement, CassettePlayerProps>(
  (
    {
      className,
      title,
      artist,
      side = "A",
      tapeType = "C-60 · CrO2",
      isPlaying = false,
      progress = 0.35,
      duration = 1800,
      accent = "rose",
      onPlayPause,
      onRewind,
      onFastForward,
      onFlipSide,
      onSeek,
      ...props
    },
    ref
  ) => {
    const clampedProgress = Math.min(1, Math.max(0, progress));
    const leftFill = 1 - clampedProgress;
    const rightFill = clampedProgress;

    return (
      <div
        ref={ref}
        className={cn(
          "w-full max-w-md select-none rounded-none border border-zinc-300 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-950 p-4 shadow-xl",
          className
        )}
        {...props}
      >
        {/* Physical Cassette Shell */}
        <div className="relative rounded-sm border border-zinc-300 dark:border-zinc-800 bg-zinc-900 p-3.5 text-white shadow-inner">
          {/* 4 Corner Chassis Screws */}
          <span aria-hidden="true" className="absolute top-2 left-2 h-1.5 w-1.5 rounded-full bg-zinc-700" />
          <span aria-hidden="true" className="absolute top-2 right-2 h-1.5 w-1.5 rounded-full bg-zinc-700" />
          <span aria-hidden="true" className="absolute bottom-2 left-2 h-1.5 w-1.5 rounded-full bg-zinc-700" />
          <span aria-hidden="true" className="absolute bottom-2 right-2 h-1.5 w-1.5 rounded-full bg-zinc-700" />

          {/* Printed J-Card Label Sticker */}
          <div className="relative overflow-hidden rounded-[2px] border border-zinc-800 bg-zinc-950">
            {/* Top Accent Stripe */}
            <div className={cn("h-1.5 w-full", ACCENT_STRIP[accent])} />

            <div className="flex items-start justify-between gap-3 px-3.5 pt-2.5 pb-2">
              <div className="min-w-0">
                <p className="truncate text-sm font-black italic uppercase tracking-tight text-white">
                  {title}
                </p>
                {artist && (
                  <p className="truncate font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                    {artist}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <span className="font-mono text-[9px] uppercase tracking-widest text-zinc-500">
                  {tapeType}
                </span>
                <span
                  className={cn(
                    "flex h-6 w-6 items-center justify-center border border-zinc-700 bg-black font-mono text-xs font-black",
                    ACCENT_TEXT[accent]
                  )}
                >
                  {side}
                </span>
              </div>
            </div>

            {/* Smoked Translucent Tape Window */}
            <div className="mx-3.5 mb-3 flex items-center justify-between rounded-sm border border-zinc-800 bg-black/90 px-4 py-2 overflow-hidden">
              <TapeReel spinning={isPlaying} tapeFill={leftFill} />

              {/* Center viewing slit with tape level ticks */}
              <div className="flex flex-1 flex-col items-center justify-center gap-1.5 px-3">
                <div className="flex w-full items-center justify-between px-1 font-mono text-[8px] text-zinc-600">
                  <span>0</span>
                  <span>50</span>
                  <span>100</span>
                </div>
                <div className="h-1.5 w-full bg-zinc-900 border border-zinc-800 overflow-hidden">
                  <div
                    style={{ width: `${Math.round(clampedProgress * 100)}%` }}
                    className={cn("h-full transition-all duration-200", ACCENT_STRIP[accent])}
                  />
                </div>
                <span className="font-mono text-[9px] tabular-nums text-zinc-500">
                  {formatTime(clampedProgress * duration)} / {formatTime(duration)}
                </span>
              </div>

              <TapeReel spinning={isPlaying} tapeFill={rightFill} />
            </div>
          </div>

          {/* Bottom Trapezoid Capstan Bridge */}
          <div className="mx-auto mt-2.5 flex h-4 w-3/5 items-center justify-around rounded-t-sm border-x border-t border-zinc-800 bg-zinc-950/90 px-4">
            <span className="h-1.5 w-1.5 rounded-full bg-zinc-700" />
            <span className="h-1.5 w-4 rounded-xs bg-zinc-800" />
            <span className="h-1.5 w-1.5 rounded-full bg-zinc-700" />
          </div>
        </div>

        {/* Interactive Tape Scrubber */}
        {onSeek && (
          <div className="mt-3">
            <Slider
              variant="tape"
              color={accent}
              min={0}
              max={100}
              step={0.1}
              value={Number((clampedProgress * 100).toFixed(1))}
              onValueChange={(val) => onSeek(val / 100)}
              aria-label="Tape position"
              className="w-full"
            />
          </div>
        )}

        {/* Mechanical Transport Deck Keys */}
        <div className="mt-3 grid grid-cols-4 gap-1.5">
          <button
            type="button"
            onClick={onRewind}
            disabled={!onRewind}
            aria-label="Rewind"
            className="flex h-10 items-center justify-center gap-1 rounded-none border border-zinc-300 dark:border-zinc-800 bg-white dark:bg-zinc-900 font-mono text-[10px] font-bold uppercase tracking-wider text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 active:translate-y-px transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor">
              <polygon points="11 19 2 12 11 5 11 19" />
              <polygon points="22 19 13 12 22 5 22 19" />
            </svg>
            <span className="hidden sm:inline">REW</span>
          </button>

          <button
            type="button"
            onClick={onPlayPause}
            disabled={!onPlayPause}
            aria-label={isPlaying ? "Pause" : "Play"}
            className={cn(
              "flex h-10 items-center justify-center gap-1.5 rounded-none border font-mono text-[10px] font-black uppercase tracking-wider active:translate-y-px transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed",
              isPlaying
                ? ACCENT_PLAY_BTN[accent]
                : "border-zinc-300 dark:border-zinc-700 bg-zinc-900 text-white dark:bg-white dark:text-black hover:opacity-90"
            )}
          >
            {isPlaying ? (
              <>
                <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor">
                  <rect x="6" y="4" width="4" height="16" />
                  <rect x="14" y="4" width="4" height="16" />
                </svg>
                <span>PAUSE</span>
              </>
            ) : (
              <>
                <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor">
                  <polygon points="6 4 20 12 6 20 6 4" />
                </svg>
                <span>PLAY</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onFastForward}
            disabled={!onFastForward}
            aria-label="Fast forward"
            className="flex h-10 items-center justify-center gap-1 rounded-none border border-zinc-300 dark:border-zinc-800 bg-white dark:bg-zinc-900 font-mono text-[10px] font-bold uppercase tracking-wider text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 active:translate-y-px transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor">
              <polygon points="13 19 22 12 13 5 13 19" />
              <polygon points="2 19 11 12 2 5 2 19" />
            </svg>
            <span className="hidden sm:inline">FF</span>
          </button>

          <button
            type="button"
            onClick={onFlipSide}
            disabled={!onFlipSide}
            aria-label={`Flip to side ${side === "A" ? "B" : "A"}`}
            className="flex h-10 items-center justify-center gap-1 rounded-none border border-zinc-300 dark:border-zinc-800 bg-white dark:bg-zinc-900 font-mono text-[10px] font-bold uppercase tracking-wider text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 active:translate-y-px transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <span>SIDE {side === "A" ? "B" : "A"}</span>
          </button>
        </div>
      </div>
    );
  }
);

CassettePlayer.displayName = "CassettePlayer";
