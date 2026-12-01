import * as React from "react";
import { cn } from "../../theme/utils";

export interface VinylProps extends React.HTMLAttributes<HTMLDivElement> {
  cover?: string;
  isSpinning?: boolean;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  showTonearm?: boolean;
}

const sizeConfig = {
  xs: {
    disc: "w-12 h-12",
    grooves: ["inset-1", "inset-2"],
    armScale: "scale-[0.3]",
    padding: "pr-4",
    spindle: "w-1.5 h-1.5",
    labelBorder: "border-[2px]",
    labelText: "text-[6px]",
  },
  sm: {
    disc: "w-24 h-24",
    grooves: ["inset-1.5", "inset-3", "inset-4.5"],
    armScale: "scale-[0.6]",
    padding: "pr-8",
    spindle: "w-2 h-2",
    labelBorder: "border-[2px]",
    labelText: "text-[8px]",
  },
  md: {
    disc: "w-40 h-40",
    grooves: ["inset-2", "inset-4", "inset-6", "inset-8"],
    armScale: "scale-100",
    padding: "pr-12",
    spindle: "w-2.5 h-2.5",
    labelBorder: "border-[3px]",
    labelText: "text-[10px]",
  },
  lg: {
    disc: "w-52 h-52",
    grooves: ["inset-2.5", "inset-5", "inset-7.5", "inset-10"],
    armScale: "scale-[1.25]",
    padding: "pr-16",
    spindle: "w-2.5 h-2.5",
    labelBorder: "border-[3px]",
    labelText: "text-[10px]",
  },
  xl: {
    disc: "w-64 h-64",
    grooves: ["inset-3", "inset-6", "inset-9", "inset-12"],
    armScale: "scale-[1.5]",
    padding: "pr-20",
    spindle: "w-3 h-3",
    labelBorder: "border-[3px]",
    labelText: "text-[11px]",
  },
};

export function Vinyl({
  cover,
  isSpinning = false,
  size = "md",
  showTonearm = false,
  className,
  ...props
}: VinylProps) {
  const cfg = sizeConfig[size] || sizeConfig.md;

  return (
    <div
      className={cn(
        "relative inline-flex items-center justify-center select-none shrink-0",
        showTonearm && cfg.padding,
        className
      )}
      {...props}
    >
      {/* Disc + Tonearm Anchor Wrapper */}
      <div className={cn("relative shrink-0", cfg.disc)}>
        {/* The Spinning Disc */}
        <div
          className={cn(
            "w-full h-full rounded-full border border-zinc-800 flex items-center justify-center bg-zinc-950 overflow-hidden relative shadow-[0_4px_20px_rgba(0,0,0,0.6)]",
            isSpinning
              ? "animate-[spin_4s_linear_infinite]"
              : "transition-transform duration-1000"
          )}
        >
          {/* Groove Texture */}
          {cfg.grooves.map((insetClass, idx) => (
            <div
              key={idx}
              className={cn(
                "absolute rounded-full border border-zinc-900 pointer-events-none",
                insetClass
              )}
            />
          ))}

          {/* Center Label / Cover Artwork */}
          <div
            className={cn(
              "relative w-[42%] h-[42%] rounded-full overflow-hidden border-zinc-950 z-10 pointer-events-none bg-zinc-900 flex items-center justify-center",
              cfg.labelBorder
            )}
          >
            {cover ? (
              <img
                src={cover}
                alt="Vinyl Cover"
                className="w-full h-full object-cover"
                draggable="false"
              />
            ) : (
              <div
                className={cn(
                  "w-full h-full bg-gradient-to-tr from-violet-950 via-zinc-900 to-zinc-950 flex items-center justify-center font-mono font-bold tracking-wider text-violet-300",
                  cfg.labelText
                )}
              >
                SMK
              </div>
            )}
          </div>

          {/* Center Spindle */}
          <div
            className={cn(
              "absolute bg-zinc-400 rounded-full border border-zinc-950 z-20",
              cfg.spindle
            )}
          />
        </div>

        {/* Mechanical Stylus (Tonearm) — faithful to legacy geometry */}
        {showTonearm && (
          <div
            className={cn(
              "absolute -right-2 top-0 w-24 h-32 origin-top-right pointer-events-none z-20",
              cfg.armScale
            )}
          >
            <div
              className={cn(
                "w-full h-full transition-transform duration-1000 ease-[cubic-bezier(0.45,0.05,0.55,0.95)]",
                isSpinning ? "rotate-[20deg]" : "rotate-[-12deg]"
              )}
              style={{ transformOrigin: "80% 15%" }}
            >
              {/* Main Pivot Base */}
              <div className="absolute top-0 right-2 w-14 h-14 bg-zinc-900 rounded-full shadow-[4px_4px_0px_rgba(0,0,0,0.5)] flex items-center justify-center border border-zinc-800">
                <div className="w-10 h-10 bg-zinc-800 rounded-full border border-zinc-700 flex items-center justify-center">
                  <div className="w-8 h-8 bg-zinc-700 rounded-full border border-zinc-900 flex items-center justify-center shadow-inner">
                    <div className="w-2 h-2 bg-zinc-500 rounded-full" />
                  </div>
                </div>
                {/* Counterweight */}
                <div className="absolute -top-7 right-0 w-7 h-12 bg-zinc-700 rounded-sm border-x border-b border-zinc-800 shadow-[2px_2px_0px_rgba(0,0,0,0.4)] -rotate-[15deg]" />
              </div>

              {/* Arm Tube */}
              <div className="absolute right-[30px] top-6 w-[8px] h-28 bg-zinc-400 rounded-full origin-top rotate-[5deg] overflow-hidden border-x border-zinc-500">
                <div className="absolute inset-y-0 left-0 w-[1px] bg-white/40" />
                <div className="absolute inset-y-0 right-0 w-[2px] bg-black/20" />
              </div>

              {/* Headshell & Needle Assembly */}
              <div className="absolute -bottom-[18px] left-[14px] w-8 h-12 flex flex-col items-center rotate-[20deg]">
                <div className="w-6 h-10 bg-zinc-900 rounded-t-sm rounded-br-2xl border-l-2 border-zinc-800 relative shadow-[4px_4px_0px_rgba(0,0,0,0.4)]">
                  <div className="absolute top-0 left-0 w-full h-[1px] bg-white/10" />
                  <div className="absolute top-1 -right-4 w-5 h-1.5 bg-zinc-800 rounded-full -rotate-[30deg] border-b border-black/40" />
                </div>
                <div className="w-3 h-4 bg-rose-600 rounded-b-sm -mt-[2px] ml-2 z-30 border-x border-b border-rose-800 shadow-[2px_2px_0px_rgba(0,0,0,0.5)] flex flex-col items-center">
                  <div className="w-full h-[1px] bg-white/20" />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
