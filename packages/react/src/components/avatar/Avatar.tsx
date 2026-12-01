import * as React from "react";
import { tv, type VariantProps } from "tailwind-variants";
import { cn } from "../../theme/utils";

export const avatarVariants = tv({
  base: "group relative inline-flex shrink-0 items-center justify-center overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900 font-mono font-semibold text-zinc-600 dark:text-zinc-300 select-none",
  variants: {
    size: {
      xs: "h-6 w-6 text-[10px]",
      sm: "h-8 w-8 text-xs",
      md: "h-10 w-10 text-xs",
      lg: "h-14 w-14 text-sm",
      xl: "h-20 w-20 text-base",
    },
    shape: {
      circle: "rounded-full",
      rounded: "rounded-xl",
      square: "rounded-md",
      sharp: "rounded-none",
    },
    variant: {
      default: "",
      stamp:
        "border-zinc-300 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-950",
    },
  },
  defaultVariants: {
    size: "md",
    shape: "circle",
    variant: "default",
  },
});

const statusColorMap = {
  online: "bg-emerald-500",
  offline: "bg-zinc-400 dark:bg-zinc-600",
  busy: "bg-rose-500",
  away: "bg-amber-500",
};

const statusSizeMap = {
  xs: "h-1.5 w-1.5",
  sm: "h-2 w-2",
  md: "h-2.5 w-2.5",
  lg: "h-3 w-3",
  xl: "h-3.5 w-3.5",
};

export type AvatarStatus = "online" | "offline" | "busy" | "away";

export interface AvatarProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof avatarVariants> {
  src?: string | null;
  alt?: string;
  fallback?: string;
  /** Optional presence dot indicator. */
  status?: AvatarStatus;
}

export const Avatar = React.forwardRef<HTMLDivElement, AvatarProps>(
  (
    {
      className,
      src,
      alt = "",
      fallback,
      size = "md",
      shape,
      variant = "default",
      status,
      children,
      ...props
    },
    ref
  ) => {
    const [imageFailed, setImageFailed] = React.useState(false);

    React.useEffect(() => {
      setImageFailed(false);
    }, [src]);

    const showImage = Boolean(src) && !imageFailed;
    const isStamp = variant === "stamp";

    return (
      <div
        ref={ref}
        className={cn(
          "relative inline-flex shrink-0",
          className
        )}
        {...props}
      >
        <div
          className={cn(
            avatarVariants({ size, shape, variant }),
            isStamp &&
              "shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)] ring-1 ring-zinc-300/60 dark:ring-zinc-800/80"
          )}
        >
          {showImage ? (
            <img
              src={src ?? undefined}
              alt={alt}
              onError={() => setImageFailed(true)}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : fallback ? (
            <span aria-label={alt || fallback} className="tracking-wider">
              {fallback.slice(0, 3).toUpperCase()}
            </span>
          ) : (
            <svg
              className="h-1/2 w-1/2 text-zinc-400 dark:text-zinc-600"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
          )}
          {isStamp && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-violet-500/10 via-transparent to-transparent"
            />
          )}
        </div>

        {status && (
          <span
            aria-label={`Status: ${status}`}
            className={cn(
              "absolute rounded-full ring-2 ring-white dark:ring-zinc-950",
              isStamp ? "-bottom-0.5 -right-0.5" : "bottom-0 right-0",
              statusSizeMap[size ?? "md"],
              statusColorMap[status]
            )}
          />
        )}
      </div>
    );
  }
);

Avatar.displayName = "Avatar";

export interface AvatarGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  max?: number;
}

export function AvatarGroup({
  className,
  max,
  children,
  ...props
}: AvatarGroupProps) {
  const childArray = React.Children.toArray(children);
  const visible = typeof max === "number" ? childArray.slice(0, max) : childArray;
  const overflow = typeof max === "number" ? childArray.length - max : 0;

  return (
    <div
      className={cn("flex items-center -space-x-2.5 overflow-hidden", className)}
      {...props}
    >
      {visible.map((child, i) => (
        <div key={i} className="relative ring-2 ring-white dark:ring-zinc-950 rounded-full">
          {child}
        </div>
      ))}
      {overflow > 0 && (
        <div className="relative z-10 flex h-10 w-10 items-center justify-center rounded-full border border-zinc-300 dark:border-zinc-800 bg-zinc-200 dark:bg-zinc-800 font-mono text-xs font-semibold text-zinc-700 dark:text-zinc-300 ring-2 ring-white dark:ring-zinc-950 select-none">
          +{overflow}
        </div>
      )}
    </div>
  );
}
