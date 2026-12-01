import * as React from "react";
import { createPortal } from "react-dom";
import { cn } from "../../theme/utils";

export interface ComboboxOption {
  value: string;
  label: string;
  description?: string;
  disabled?: boolean;
  group?: string;
}

export interface ComboboxProps {
  options: ComboboxOption[];
  /** Controlled value (single-select mode) */
  value?: string;
  /** Uncontrolled default value (single-select mode) */
  defaultValue?: string;
  /** Fires when value changes (single-select mode) */
  onValueChange?: (value: string) => void;
  /** Enable multi-select tag mode */
  multiple?: boolean;
  /** Controlled selected values (multi-select mode) */
  values?: string[];
  /** Uncontrolled default values (multi-select mode) */
  defaultValues?: string[];
  /** Fires when selected values change (multi-select mode) */
  onValuesChange?: (values: string[]) => void;
  /** Allow creating a new option when no exact match exists */
  creatable?: boolean;
  /** Optional handler invoked when creating a new option. May return a custom ComboboxOption or value string. */
  onCreateOption?: (inputValue: string) => ComboboxOption | string | void;
  /** Custom label renderer for the create row */
  createLabel?: (inputValue: string) => React.ReactNode;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyMessage?: string;
  /** Optional controlled search query */
  searchValue?: string;
  /** Fires when search query changes */
  onSearchChange?: (query: string) => void;
  /** Custom filter predicate */
  filterOption?: (option: ComboboxOption, query: string) => boolean;
  clearable?: boolean;
  /** Popover placement relative to trigger. Defaults to "bottom". */
  placement?: "bottom" | "top" | "auto";
  size?: "sm" | "default" | "lg";
  accent?: "violet" | "rose";
  disabled?: boolean;
  invalid?: boolean;
  className?: string;
  "aria-label"?: string;
}

const triggerSizeMap = {
  sm: "min-h-8 px-2.5 py-1 text-xs rounded-md",
  default: "min-h-9 px-3 py-1.5 text-sm rounded-lg",
  lg: "min-h-11 px-4 py-2 text-base rounded-xl",
};

const accentStyles = {
  violet: {
    triggerFocus: "focus-visible:ring-violet-500/30 focus-visible:border-violet-500",
    triggerOpen: "border-violet-500 ring-2 ring-violet-500/25",
    chevronOpen: "text-violet-500",
    selectedRow:
      "bg-violet-500/10 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300 font-medium",
    checkIcon: "text-violet-600 dark:text-violet-400",
    createRow:
      "text-violet-700 dark:text-violet-300 hover:bg-violet-500/10 dark:hover:bg-violet-500/15",
    createRowHighlighted: "bg-violet-500/15 text-violet-700 dark:text-violet-200",
  },
  rose: {
    triggerFocus: "focus-visible:ring-rose-500/25 focus-visible:border-rose-600",
    triggerOpen: "border-rose-600 ring-2 ring-rose-600/25",
    chevronOpen: "text-rose-500",
    selectedRow:
      "bg-rose-500/10 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300 font-medium",
    checkIcon: "text-rose-600 dark:text-rose-400",
    createRow:
      "text-rose-700 dark:text-rose-300 hover:bg-rose-500/10 dark:hover:bg-rose-500/15",
    createRowHighlighted: "bg-rose-500/15 text-rose-700 dark:text-rose-200",
  },
};

function defaultFilter(option: ComboboxOption, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return (
    option.label.toLowerCase().includes(q) ||
    option.value.toLowerCase().includes(q) ||
    (option.description ? option.description.toLowerCase().includes(q) : false)
  );
}

function slugifyValue(label: string): string {
  const slug = label
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return slug || label.trim().toLowerCase();
}

export function Combobox({
  options,
  value: controlledValue,
  defaultValue = "",
  onValueChange,
  multiple = false,
  values: controlledValues,
  defaultValues = [],
  onValuesChange,
  creatable = false,
  onCreateOption,
  createLabel,
  placeholder = "Select an option...",
  searchPlaceholder = "Search...",
  emptyMessage = "No matching options.",
  searchValue: controlledSearch,
  onSearchChange,
  filterOption = defaultFilter,
  clearable = false,
  placement = "bottom",
  size = "default",
  accent = "violet",
  disabled = false,
  invalid = false,
  className,
  "aria-label": ariaLabel,
}: ComboboxProps) {
  const [uncontrolledValue, setUncontrolledValue] = React.useState(defaultValue);
  const [uncontrolledValues, setUncontrolledValues] =
    React.useState<string[]>(defaultValues);
  const [createdOptions, setCreatedOptions] = React.useState<ComboboxOption[]>([]);
  const [uncontrolledSearch, setUncontrolledSearch] = React.useState("");
  const [open, setOpen] = React.useState(false);
  const [highlightedIndex, setHighlightedIndex] = React.useState(0);
  const [coords, setCoords] = React.useState<{
    top: number;
    left: number;
    width: number;
    placement: "bottom" | "top";
  } | null>(null);

  const triggerRef = React.useRef<HTMLButtonElement | null>(null);
  const popoverRef = React.useRef<HTMLDivElement | null>(null);
  const searchInputRef = React.useRef<HTMLInputElement | null>(null);
  const listboxId = React.useId();

  const isSingleControlled = controlledValue !== undefined;
  const isMultiControlled = controlledValues !== undefined;
  const isSearchControlled = controlledSearch !== undefined;

  const currentValue = isSingleControlled ? controlledValue : uncontrolledValue;
  const currentValues = isMultiControlled ? controlledValues : uncontrolledValues;
  const query = isSearchControlled ? controlledSearch : uncontrolledSearch;

  const setQuery = React.useCallback(
    (next: string) => {
      if (!isSearchControlled) setUncontrolledSearch(next);
      onSearchChange?.(next);
    },
    [isSearchControlled, onSearchChange]
  );

  // Merge external options with locally created options (deduped by value)
  const allOptions = React.useMemo(() => {
    const seen = new Set(options.map((o) => o.value));
    const merged = [...options];
    for (const item of createdOptions) {
      if (!seen.has(item.value)) {
        seen.add(item.value);
        merged.push(item);
      }
    }
    return merged;
  }, [options, createdOptions]);

  const filteredOptions = React.useMemo(
    () => allOptions.filter((opt) => filterOption(opt, query)),
    [allOptions, filterOption, query]
  );

  const trimmedQuery = query.trim();
  const hasExactMatch = React.useMemo(() => {
    if (!trimmedQuery) return true;
    const lower = trimmedQuery.toLowerCase();
    return allOptions.some(
      (o) => o.label.toLowerCase() === lower || o.value.toLowerCase() === lower
    );
  }, [allOptions, trimmedQuery]);

  const canCreate = creatable && trimmedQuery.length > 0 && !hasExactMatch;
  const totalNavigable = filteredOptions.length + (canCreate ? 1 : 0);

  const selectedOption = !multiple
    ? allOptions.find((o) => o.value === currentValue)
    : undefined;

  const selectedOptions = React.useMemo(() => {
    if (!multiple) return [];
    const map = new Map(allOptions.map((o) => [o.value, o]));
    return currentValues.map((v) => map.get(v) ?? { value: v, label: v });
  }, [multiple, allOptions, currentValues]);

  const hasSelection = multiple ? currentValues.length > 0 : Boolean(currentValue);
  const theme = accentStyles[accent];

  const selectOption = React.useCallback(
    (opt: ComboboxOption) => {
      if (opt.disabled) return;
      if (multiple) {
        const exists = currentValues.includes(opt.value);
        const next = exists
          ? currentValues.filter((v) => v !== opt.value)
          : [...currentValues, opt.value];
        if (!isMultiControlled) setUncontrolledValues(next);
        onValuesChange?.(next);
        setQuery("");
        searchInputRef.current?.focus({ preventScroll: true });
      } else {
        if (!isSingleControlled) setUncontrolledValue(opt.value);
        onValueChange?.(opt.value);
        setOpen(false);
        setQuery("");
        triggerRef.current?.focus({ preventScroll: true });
      }
    },
    [
      multiple,
      currentValues,
      isMultiControlled,
      onValuesChange,
      isSingleControlled,
      onValueChange,
      setQuery,
    ]
  );

  const handleCreate = React.useCallback(() => {
    if (!canCreate) return;
    const result = onCreateOption?.(trimmedQuery);
    let newOption: ComboboxOption;

    if (result && typeof result === "object") {
      newOption = result;
    } else if (typeof result === "string" && result.length > 0) {
      newOption = { value: result, label: trimmedQuery };
    } else {
      newOption = { value: slugifyValue(trimmedQuery), label: trimmedQuery };
    }

    setCreatedOptions((prev) =>
      prev.some((o) => o.value === newOption.value) ? prev : [...prev, newOption]
    );

    if (multiple) {
      const next = currentValues.includes(newOption.value)
        ? currentValues
        : [...currentValues, newOption.value];
      if (!isMultiControlled) setUncontrolledValues(next);
      onValuesChange?.(next);
      setQuery("");
      searchInputRef.current?.focus({ preventScroll: true });
    } else {
      if (!isSingleControlled) setUncontrolledValue(newOption.value);
      onValueChange?.(newOption.value);
      setOpen(false);
      setQuery("");
      triggerRef.current?.focus({ preventScroll: true });
    }
  }, [
    canCreate,
    trimmedQuery,
    onCreateOption,
    multiple,
    currentValues,
    isMultiControlled,
    onValuesChange,
    isSingleControlled,
    onValueChange,
    setQuery,
  ]);

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (multiple) {
      if (!isMultiControlled) setUncontrolledValues([]);
      onValuesChange?.([]);
    } else {
      if (!isSingleControlled) setUncontrolledValue("");
      onValueChange?.("");
    }
  };

  const removeTag = (val: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (disabled) return;
    const next = currentValues.filter((v) => v !== val);
    if (!isMultiControlled) setUncontrolledValues(next);
    onValuesChange?.(next);
  };

  const updatePosition = React.useCallback(() => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    let resolved: "bottom" | "top" = "bottom";
    if (placement === "top") {
      resolved = "top";
    } else if (placement === "auto") {
      const estimatedHeight = 310;
      const spaceBelow = window.innerHeight - rect.bottom;
      resolved = spaceBelow < estimatedHeight && rect.top > estimatedHeight ? "top" : "bottom";
    }
    setCoords({
      top:
        resolved === "top"
          ? rect.top + window.scrollY - 6
          : rect.bottom + window.scrollY + 6,
      left: rect.left + window.scrollX,
      width: Math.max(rect.width, 220),
      placement: resolved,
    });
  }, [placement]);

  React.useLayoutEffect(() => {
    if (!open) {
      setCoords(null);
      return;
    }
    updatePosition();
  }, [open, updatePosition]);

  React.useEffect(() => {
    if (!open) return;
    setHighlightedIndex(0);

    const frame = requestAnimationFrame(() => {
      searchInputRef.current?.focus({ preventScroll: true });
    });

    const onPointerDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        !triggerRef.current?.contains(target) &&
        !popoverRef.current?.contains(target)
      ) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus({ preventScroll: true });
      }
    };

    window.addEventListener("scroll", updatePosition, true);
    window.addEventListener("resize", updatePosition);
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", updatePosition, true);
      window.removeEventListener("resize", updatePosition);
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, updatePosition]);

  // Keep highlight index in bounds when filtering changes
  React.useEffect(() => {
    if (totalNavigable === 0) {
      setHighlightedIndex(-1);
    } else if (highlightedIndex >= totalNavigable || highlightedIndex < 0) {
      setHighlightedIndex(0);
    }
  }, [totalNavigable, highlightedIndex]);

  const handleTriggerKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp" || e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setOpen(true);
    }
  };

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (totalNavigable === 0) return;
      setHighlightedIndex((prev) => (prev + 1) % totalNavigable);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (totalNavigable === 0) return;
      setHighlightedIndex((prev) => (prev - 1 + totalNavigable) % totalNavigable);
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (highlightedIndex >= 0 && highlightedIndex < filteredOptions.length) {
        selectOption(filteredOptions[highlightedIndex]);
      } else if (canCreate && (highlightedIndex === filteredOptions.length || filteredOptions.length === 0)) {
        handleCreate();
      }
    } else if (e.key === "Backspace" && multiple && query === "" && currentValues.length > 0) {
      const next = currentValues.slice(0, -1);
      if (!isMultiControlled) setUncontrolledValues(next);
      onValuesChange?.(next);
    }
  };

  // Precompute optional group headers
  const hasGroups = filteredOptions.some((o) => Boolean(o.group));

  return (
    <div className={cn("relative w-full", className)}>
      <button
        ref={triggerRef}
        type="button"
        role="combobox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-haspopup="listbox"
        aria-label={ariaLabel}
        aria-invalid={invalid || undefined}
        disabled={disabled}
        onClick={() => setOpen((prev) => !prev)}
        onKeyDown={handleTriggerKeyDown}
        className={cn(
          "flex w-full items-center justify-between gap-2 border bg-white text-zinc-950 transition-all duration-200 outline-none cursor-pointer text-left",
          "dark:bg-zinc-900/70 dark:text-zinc-50",
          "border-zinc-200 hover:border-zinc-300 dark:border-zinc-800 dark:hover:border-zinc-700",
          "focus-visible:ring-2",
          theme.triggerFocus,
          open && theme.triggerOpen,
          invalid &&
            "border-rose-500/70 focus-visible:border-rose-500 focus-visible:ring-rose-500/25",
          disabled && "opacity-50 pointer-events-none cursor-not-allowed",
          triggerSizeMap[size]
        )}
      >
        <div className="flex flex-1 flex-wrap items-center gap-1.5 min-w-0">
          {multiple ? (
            selectedOptions.length > 0 ? (
              selectedOptions.map((opt) => (
                <span
                  key={opt.value}
                  className="inline-flex items-center gap-1 rounded-md border border-zinc-200 dark:border-zinc-700/80 bg-zinc-100 dark:bg-zinc-800/90 px-1.5 py-0.5 text-xs font-medium text-zinc-800 dark:text-zinc-100 max-w-full"
                >
                  <span className="truncate">{opt.label}</span>
                  <span
                    role="button"
                    tabIndex={-1}
                    aria-label={`Remove ${opt.label}`}
                    onClick={(e) => removeTag(opt.value, e)}
                    className="inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-sm text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700 hover:text-zinc-700 dark:hover:text-white transition-colors"
                  >
                    <svg
                      className="h-2.5 w-2.5"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <line x1="18" x2="6" y1="6" y2="18" />
                      <line x1="6" x2="18" y1="6" y2="18" />
                    </svg>
                  </span>
                </span>
              ))
            ) : (
              <span className="truncate text-zinc-400 dark:text-zinc-500">
                {placeholder}
              </span>
            )
          ) : (
            <span
              className={cn(
                "truncate",
                !selectedOption && "text-zinc-400 dark:text-zinc-500"
              )}
            >
              {selectedOption ? selectedOption.label : placeholder}
            </span>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-1">
          {clearable && hasSelection && !disabled && (
            <span
              role="button"
              tabIndex={-1}
              aria-label="Clear selection"
              onClick={handleClear}
              className="flex h-5 w-5 items-center justify-center rounded text-zinc-400 hover:bg-zinc-200/70 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200 transition-colors"
            >
              <svg
                className="h-3.5 w-3.5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="18" x2="6" y1="6" y2="18" />
                <line x1="6" x2="18" y1="6" y2="18" />
              </svg>
            </span>
          )}
          <svg
            className={cn(
              "h-4 w-4 shrink-0 text-zinc-400 transition-transform duration-200",
              open && cn("rotate-180", theme.chevronOpen)
            )}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        </div>
      </button>

      {open &&
        coords !== null &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={popoverRef}
            style={{
              position: "absolute",
              top: coords.top,
              left: coords.left,
              width: coords.width,
              transform: coords.placement === "top" ? "translateY(-100%)" : undefined,
            }}
            className="z-[9999] overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 shadow-2xl shadow-black/20 dark:shadow-black/75 animate-in fade-in-50 zoom-in-95 duration-100"
          >
            {/* Search Input Header */}
            <div className="flex items-center gap-2 border-b border-zinc-200/80 dark:border-zinc-800/80 px-3 py-2">
              <svg
                className="h-3.5 w-3.5 shrink-0 text-zinc-400 dark:text-zinc-500"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
              <input
                ref={searchInputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleSearchKeyDown}
                placeholder={searchPlaceholder}
                aria-label={searchPlaceholder}
                aria-controls={listboxId}
                className="w-full bg-transparent text-sm text-zinc-950 dark:text-zinc-50 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 outline-none"
              />
              {query.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    searchInputRef.current?.focus({ preventScroll: true });
                  }}
                  aria-label="Clear search"
                  className="flex h-5 w-5 shrink-0 items-center justify-center rounded text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-700 dark:hover:text-zinc-200 transition-colors cursor-pointer"
                >
                  <svg
                    className="h-3 w-3"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <line x1="18" x2="6" y1="6" y2="18" />
                    <line x1="6" x2="18" y1="6" y2="18" />
                  </svg>
                </button>
              )}
            </div>

            {/* Options Listbox */}
            <ul
              id={listboxId}
              role="listbox"
              aria-multiselectable={multiple || undefined}
              className="max-h-60 overflow-y-auto rkd-scrollbar p-1.5"
            >
              {filteredOptions.length === 0 && !canCreate ? (
                <li className="px-3 py-6 text-center text-xs text-zinc-500 dark:text-zinc-500">
                  {emptyMessage}
                </li>
              ) : (
                filteredOptions.map((opt, idx) => {
                  const isSelected = multiple
                    ? currentValues.includes(opt.value)
                    : opt.value === currentValue;
                  const isHighlighted = idx === highlightedIndex;
                  const prevGroup = idx > 0 ? filteredOptions[idx - 1].group : undefined;
                  const showGroupHeader = hasGroups && opt.group && opt.group !== prevGroup;

                  return (
                    <React.Fragment key={opt.value}>
                      {showGroupHeader && (
                        <li
                          role="presentation"
                          className={cn(
                            "px-2.5 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500",
                            idx > 0 && "mt-1 border-t border-zinc-200/70 dark:border-zinc-800/70 pt-2"
                          )}
                        >
                          {opt.group}
                        </li>
                      )}
                      <li
                        role="option"
                        aria-selected={isSelected}
                        aria-disabled={opt.disabled || undefined}
                        onMouseEnter={() => setHighlightedIndex(idx)}
                        onClick={() => selectOption(opt)}
                        className={cn(
                          "flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-sm transition-colors cursor-pointer select-none",
                          opt.disabled && "opacity-40 pointer-events-none",
                          isSelected
                            ? theme.selectedRow
                            : isHighlighted
                            ? "bg-zinc-100 dark:bg-zinc-900 text-zinc-950 dark:text-zinc-100"
                            : "text-zinc-700 dark:text-zinc-300"
                        )}
                      >
                        <div className="min-w-0">
                          <div className="truncate">{opt.label}</div>
                          {opt.description && (
                            <div className="truncate text-xs text-zinc-500 dark:text-zinc-400">
                              {opt.description}
                            </div>
                          )}
                        </div>
                        {isSelected && (
                          <svg
                            className={cn("h-4 w-4 shrink-0", theme.checkIcon)}
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <polyline points="20 6 9 17 4 12" />
                          </svg>
                        )}
                      </li>
                    </React.Fragment>
                  );
                })
              )}

              {/* Creatable Row */}
              {canCreate && (
                <li
                  role="option"
                  aria-selected={false}
                  onMouseEnter={() => setHighlightedIndex(filteredOptions.length)}
                  onClick={handleCreate}
                  className={cn(
                    "flex items-center gap-2 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors cursor-pointer select-none",
                    filteredOptions.length > 0 &&
                      "mt-1 border-t border-zinc-200/80 dark:border-zinc-800/80 pt-2.5",
                    highlightedIndex === filteredOptions.length
                      ? theme.createRowHighlighted
                      : theme.createRow
                  )}
                >
                  <svg
                    className="h-4 w-4 shrink-0"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M5 12h14" />
                    <path d="M12 5v14" />
                  </svg>
                  <span className="truncate">
                    {createLabel ? createLabel(trimmedQuery) : `Create "${trimmedQuery}"`}
                  </span>
                </li>
              )}
            </ul>
          </div>,
          document.body
        )}
    </div>
  );
}
