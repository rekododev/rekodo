import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { tv, type VariantProps } from "tailwind-variants";
import { cn } from "../../theme/utils";

export const buttonVariants = tv({
  base: "inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-medium transition-all duration-200 outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-violet-500 disabled:pointer-events-none disabled:opacity-50 cursor-pointer active:scale-[0.98]",
  variants: {
    variant: {
      default:
        "bg-violet-600 text-white hover:bg-violet-500 shadow-md shadow-violet-600/20 dark:bg-violet-600 dark:hover:bg-violet-500 dark:text-white",
      secondary:
        "bg-zinc-100 text-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700",
      outline:
        "border border-zinc-200 bg-transparent text-zinc-900 hover:bg-zinc-100 hover:border-zinc-300 dark:border-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-900 dark:hover:border-zinc-700",
      ghost:
        "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-zinc-100",
      danger:
        "bg-rose-600 text-white hover:bg-rose-500 dark:bg-rose-500 dark:hover:bg-rose-400 shadow-md shadow-rose-600/20",
      brutalist:
        "rounded-none bg-zinc-950 text-white dark:bg-white dark:text-black font-black italic uppercase tracking-tight shadow-[5px_5px_0px_#7c3aed] hover:bg-violet-600 hover:text-white dark:hover:bg-violet-600 dark:hover:text-white hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[3px_3px_0px_#4c1d95] active:translate-x-[5px] active:translate-y-[5px] active:shadow-none active:scale-100",
      poster:
        "rounded-none bg-rose-600 text-black font-black italic uppercase tracking-tight -rotate-1 hover:rotate-0 shadow-[5px_5px_0px_#18181b] dark:shadow-[5px_5px_0px_#000000] hover:bg-rose-500 hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[3px_3px_0px_#000000] active:translate-x-[5px] active:translate-y-[5px] active:shadow-none active:scale-100 focus-visible:ring-rose-500",
    },
    size: {
      sm: "h-8 px-3 text-xs rounded-md",
      default: "h-9 px-4 py-2 rounded-lg",
      lg: "h-11 px-6 text-base rounded-xl",
      icon: "h-9 w-9 rounded-lg p-0",
    },
  },
  compoundVariants: [
    {
      variant: ["brutalist", "poster"],
      size: "sm",
      class: "rounded-none h-9 px-4 text-xs",
    },
    {
      variant: ["brutalist", "poster"],
      size: "default",
      class: "rounded-none h-11 px-6 text-sm",
    },
    {
      variant: ["brutalist", "poster"],
      size: "lg",
      class: "rounded-none h-13 px-9 text-lg",
    },
    {
      variant: ["brutalist", "poster"],
      size: "icon",
      class: "rounded-none h-10 w-10 p-0",
    },
  ],
  defaultVariants: {
    variant: "default",
    size: "default",
  },
});

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        ref={ref}
        className={cn(buttonVariants({ variant, size }), className)}
        {...props}
      />
    );
  }
);

Button.displayName = "Button";
