import * as React from "react";
import { tv, type VariantProps } from "tailwind-variants";
import { cn } from "../../theme/utils";

export const breadcrumbVariants = tv({
  base: "inline-flex max-w-full items-center",
  variants: {
    variant: {
      station:
        "rounded-full border border-zinc-800/90 bg-zinc-950/80 px-3.5 py-2 backdrop-blur-xl shadow-[0_4px_20px_rgba(0,0,0,0.35),inset_0_1px_0_rgba(255,255,255,0.05)]",
      alley:
        "rounded-xl border border-zinc-800/90 bg-zinc-950/75 px-3 py-1.5 backdrop-blur-md",
      minimal: "py-1",
    },
  },
  defaultVariants: {
    variant: "station",
  },
});

export type BreadcrumbVariant = "station" | "alley" | "minimal";

const BreadcrumbContext = React.createContext<{ variant: BreadcrumbVariant }>({
  variant: "station",
});

export interface BreadcrumbItemData {
  label: string;
  href?: string;
  icon?: React.ReactNode;
  onClick?: React.MouseEventHandler<HTMLAnchorElement | HTMLButtonElement>;
  current?: boolean;
}

export interface BreadcrumbProps
  extends React.ComponentPropsWithoutRef<"nav">,
    VariantProps<typeof breadcrumbVariants> {
  items?: BreadcrumbItemData[];
  separator?: React.ReactNode;
}

export const Breadcrumb = React.forwardRef<HTMLElement, BreadcrumbProps>(
  ({ variant = "station", items, separator, className, children, ...props }, ref) => {
    const resolvedVariant: BreadcrumbVariant = variant ?? "station";

    return (
      <BreadcrumbContext.Provider value={{ variant: resolvedVariant }}>
        <nav
          ref={ref}
          aria-label="Breadcrumb"
          className={cn(breadcrumbVariants({ variant: resolvedVariant }), className)}
          {...props}
        >
          {items && items.length > 0 ? (
            <BreadcrumbList>
              {items.map((item, idx) => {
                const isLast = item.current ?? idx === items.length - 1;
                return (
                  <React.Fragment key={`${item.label}-${idx}`}>
                    <BreadcrumbItem>
                      {isLast ? (
                        <BreadcrumbPage icon={item.icon}>{item.label}</BreadcrumbPage>
                      ) : (
                        <BreadcrumbLink
                          href={item.href}
                          onClick={item.onClick}
                          icon={item.icon}
                        >
                          {item.label}
                        </BreadcrumbLink>
                      )}
                    </BreadcrumbItem>
                    {!isLast && <BreadcrumbSeparator>{separator}</BreadcrumbSeparator>}
                  </React.Fragment>
                );
              })}
            </BreadcrumbList>
          ) : (
            children
          )}
        </nav>
      </BreadcrumbContext.Provider>
    );
  }
);
Breadcrumb.displayName = "Breadcrumb";

export const BreadcrumbList = React.forwardRef<
  HTMLOListElement,
  React.ComponentPropsWithoutRef<"ol">
>(({ className, ...props }, ref) => {
  const { variant } = React.useContext(BreadcrumbContext);

  return (
    <ol
      ref={ref}
      className={cn(
        "flex flex-wrap items-center",
        variant === "station" ? "gap-0" : "gap-1.5",
        className
      )}
      {...props}
    />
  );
});
BreadcrumbList.displayName = "BreadcrumbList";

export const BreadcrumbItem = React.forwardRef<
  HTMLLIElement,
  React.ComponentPropsWithoutRef<"li">
>(({ className, ...props }, ref) => (
  <li
    ref={ref}
    className={cn("inline-flex items-center", className)}
    {...props}
  />
));
BreadcrumbItem.displayName = "BreadcrumbItem";

export interface BreadcrumbLinkProps
  extends React.ComponentPropsWithoutRef<"a"> {
  icon?: React.ReactNode;
}

export const BreadcrumbLink = React.forwardRef<HTMLAnchorElement, BreadcrumbLinkProps>(
  ({ className, icon, children, ...props }, ref) => {
    const { variant } = React.useContext(BreadcrumbContext);

    if (variant === "station") {
      return (
        <a
          ref={ref}
          className={cn(
            "group inline-flex items-center gap-2 rounded-full px-2 py-0.5 text-xs font-medium text-zinc-400 hover:text-zinc-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/60",
            className
          )}
          {...props}
        >
          <span
            aria-hidden="true"
            className="h-2 w-2 rounded-full border border-zinc-600 bg-zinc-950 transition-all group-hover:border-violet-400 group-hover:bg-violet-500/40"
          />
          {icon && (
            <span className="text-zinc-500 group-hover:text-violet-400 transition-colors">
              {icon}
            </span>
          )}
          <span>{children}</span>
        </a>
      );
    }

    if (variant === "alley") {
      return (
        <a
          ref={ref}
          className={cn(
            "group inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-xs font-medium text-zinc-400 hover:bg-white/5 hover:text-zinc-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/60",
            className
          )}
          {...props}
        >
          {icon && (
            <span className="text-zinc-500 group-hover:text-violet-400 transition-colors">
              {icon}
            </span>
          )}
          <span>{children}</span>
        </a>
      );
    }

    return (
      <a
        ref={ref}
        className={cn(
          "inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 hover:text-zinc-200 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/60 rounded",
          className
        )}
        {...props}
      >
        {icon}
        <span>{children}</span>
      </a>
    );
  }
);
BreadcrumbLink.displayName = "BreadcrumbLink";

export interface BreadcrumbPageProps
  extends React.ComponentPropsWithoutRef<"span"> {
  icon?: React.ReactNode;
}

export const BreadcrumbPage = React.forwardRef<HTMLSpanElement, BreadcrumbPageProps>(
  ({ className, icon, children, ...props }, ref) => {
    const { variant } = React.useContext(BreadcrumbContext);

    if (variant === "station") {
      return (
        <span
          ref={ref}
          role="link"
          aria-disabled="true"
          aria-current="page"
          className={cn(
            "inline-flex items-center gap-2 rounded-full bg-violet-500/12 border border-violet-500/25 px-2.5 py-0.5 text-xs font-semibold text-violet-200",
            className
          )}
          {...props}
        >
          <span aria-hidden="true" className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full rounded-full bg-violet-400 opacity-60 animate-ping" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-violet-400 shadow-[0_0_8px_rgba(167,139,250,0.9)]" />
          </span>
          {icon && <span className="text-violet-400">{icon}</span>}
          <span>{children}</span>
        </span>
      );
    }

    if (variant === "alley") {
      return (
        <span
          ref={ref}
          role="link"
          aria-disabled="true"
          aria-current="page"
          className={cn(
            "inline-flex items-center gap-1.5 rounded-md border-l-2 border-violet-500 bg-violet-500/10 px-2.5 py-0.5 text-xs font-semibold text-white",
            className
          )}
          {...props}
        >
          {icon && <span className="text-violet-400">{icon}</span>}
          <span>{children}</span>
        </span>
      );
    }

    return (
      <span
        ref={ref}
        role="link"
        aria-disabled="true"
        aria-current="page"
        className={cn(
          "inline-flex items-center gap-1.5 text-xs font-semibold text-violet-400",
          className
        )}
        {...props}
      >
        {icon}
        <span>{children}</span>
      </span>
    );
  }
);
BreadcrumbPage.displayName = "BreadcrumbPage";

export const BreadcrumbSeparator = React.forwardRef<
  HTMLLIElement,
  React.ComponentPropsWithoutRef<"li">
>(({ children, className, ...props }, ref) => {
  const { variant } = React.useContext(BreadcrumbContext);

  return (
    <li
      ref={ref}
      role="presentation"
      aria-hidden="true"
      className={cn("inline-flex items-center select-none", className)}
      {...props}
    >
      {children ? (
        children
      ) : variant === "station" ? (
        <span className="mx-0.5 h-px w-4 bg-gradient-to-r from-zinc-700 via-zinc-700 to-violet-500/50" />
      ) : variant === "alley" ? (
        <span className="font-mono text-[11px] text-zinc-700">/</span>
      ) : (
        <span className="font-mono text-[11px] text-zinc-700">/</span>
      )}
    </li>
  );
});
BreadcrumbSeparator.displayName = "BreadcrumbSeparator";
