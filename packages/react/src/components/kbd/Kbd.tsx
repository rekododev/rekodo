import * as React from "react";
import { tv, type VariantProps } from "tailwind-variants";
import { cn } from "../../theme/utils";

export const kbdVariants = tv({
  base: "inline-flex items-center justify-center font-mono font-semibold select-none leading-none tracking-wider uppercase border transition-all duration-75 active:translate-y-[1px]",
  variants: {
    variant: {
      default:
        "rounded-[4px] border-zinc-300 dark:border-zinc-700 bg-zinc-100 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 shadow-[0_2px_0_0_#d4d4d8] dark:shadow-[0_2px_0_0_#27272a] active:shadow-none",
      subtle:
        "rounded-[3px] border-zinc-200/90 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 shadow-[0_1px_0_0_#e4e4e7] dark:shadow-[0_1px_0_0_#18181b]",
      primary:
        "rounded-[4px] border-violet-500/40 bg-violet-500/15 text-violet-700 dark:text-violet-300 shadow-[0_2px_0_0_rgba(124,58,237,0.35)] dark:shadow-[0_2px_0_0_rgba(139,92,246,0.3)] active:shadow-none",
      chunky:
        "rounded-[4px] border border-t-zinc-200 border-x-zinc-300 border-b-zinc-400 dark:border-t-zinc-700 dark:border-x-zinc-800 dark:border-b-zinc-950 bg-gradient-to-b from-zinc-50 to-zinc-200 dark:from-zinc-800 dark:to-zinc-900 text-zinc-900 dark:text-zinc-100 shadow-[0_2.5px_0_0_#a1a1aa] dark:shadow-[0_2.5px_0_0_#09090b] active:shadow-none",
    },
    size: {
      sm: "min-w-[18px] h-4.5 px-1 text-[9.5px]",
      default: "min-w-[22px] h-5.5 px-1.5 text-[10.5px]",
      lg: "min-w-[26px] h-7 px-2 text-xs",
    },
  },
  defaultVariants: {
    variant: "default",
    size: "default",
  },
});

export interface KbdProps
  extends React.HTMLAttributes<HTMLElement>,
    VariantProps<typeof kbdVariants> {}

export const Kbd = React.forwardRef<HTMLElement, KbdProps>(
  ({ className, variant, size, ...props }, ref) => (
    <kbd
      ref={ref}
      className={cn(kbdVariants({ variant, size }), className)}
      {...props}
    />
  )
);

Kbd.displayName = "Kbd";
