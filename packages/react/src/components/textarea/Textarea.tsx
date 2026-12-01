import * as React from "react";
import { tv, type VariantProps } from "tailwind-variants";
import { cn } from "../../theme/utils";

export const textareaVariants = tv({
  base: "flex min-h-[88px] w-full rounded-lg border px-3 py-2 text-sm transition-all duration-200 outline-none rkd-scrollbar placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus-visible:ring-2 focus-visible:ring-violet-500/30 focus-visible:border-violet-500 dark:focus-visible:border-violet-500 disabled:cursor-not-allowed disabled:opacity-50",
  variants: {
    variant: {
      default:
        "border-zinc-200 bg-white text-zinc-950 dark:border-zinc-800 dark:bg-zinc-900/70 dark:text-zinc-50 hover:border-zinc-300 dark:hover:border-zinc-700",
      subtle:
        "border-transparent bg-zinc-100 text-zinc-950 dark:bg-zinc-900 dark:text-zinc-50 hover:bg-zinc-200/70 dark:hover:bg-zinc-800/80",
      ghost:
        "border-transparent bg-transparent text-zinc-950 dark:text-zinc-50 hover:bg-zinc-100/70 dark:hover:bg-zinc-900/70",
    },
    invalid: {
      true: "border-rose-500/70 dark:border-rose-500/70 focus-visible:border-rose-500 focus-visible:ring-rose-500/25",
    },
    resize: {
      none: "resize-none",
      vertical: "resize-y",
      both: "resize",
    },
  },
  defaultVariants: {
    variant: "default",
    resize: "vertical",
  },
});

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement>,
    VariantProps<typeof textareaVariants> {
  showCount?: boolean;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      className,
      variant,
      invalid,
      resize,
      showCount = false,
      maxLength,
      value,
      defaultValue,
      onChange,
      ...props
    },
    ref
  ) => {
    const [uncontrolled, setUncontrolled] = React.useState(
      String(defaultValue ?? "")
    );
    const isControlled = value !== undefined;
    const currentLen = isControlled
      ? String(value ?? "").length
      : uncontrolled.length;

    const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      if (!isControlled) setUncontrolled(e.target.value);
      onChange?.(e);
    };

    const el = (
      <textarea
        ref={ref}
        maxLength={maxLength}
        value={isControlled ? value : undefined}
        defaultValue={!isControlled ? defaultValue : undefined}
        onChange={handleChange}
        aria-invalid={invalid || undefined}
        className={cn(textareaVariants({ variant, invalid, resize }), className)}
        {...props}
      />
    );

    if (!showCount) return el;

    return (
      <div className="w-full space-y-1.5">
        {el}
        <div className="flex justify-end font-mono text-[11px] text-zinc-400 dark:text-zinc-500 tabular-nums">
          {currentLen}
          {maxLength !== undefined ? ` / ${maxLength}` : ""}
        </div>
      </div>
    );
  }
);

Textarea.displayName = "Textarea";
