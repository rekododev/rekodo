import * as React from "react";
import { cn } from "../../theme/utils";

export interface FileUploadProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  accept?: string;
  maxSizeBytes?: number;
  label?: string;
  description?: string;
  previewUrl?: string | null;
  progress?: number;
  disabled?: boolean;
  onFileSelect?: (file: File | null) => void;
}

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function FileUpload({
  accept = "image/*",
  maxSizeBytes = 10 * 1024 * 1024,
  label = "Upload File",
  description = "Drag and drop a file here, or click to browse",
  previewUrl,
  progress,
  disabled = false,
  onFileSelect,
  className,
  ...props
}: FileUploadProps) {
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = React.useState(false);
  const [selectedFile, setSelectedFile] = React.useState<File | null>(null);
  const [localPreview, setLocalPreview] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    return () => {
      if (localPreview) URL.revokeObjectURL(localPreview);
    };
  }, [localPreview]);

  const handleFile = (file: File | null) => {
    setError(null);
    if (!file) {
      setSelectedFile(null);
      if (localPreview) URL.revokeObjectURL(localPreview);
      setLocalPreview(null);
      onFileSelect?.(null);
      return;
    }

    if (maxSizeBytes && file.size > maxSizeBytes) {
      setError(`File exceeds ${formatBytes(maxSizeBytes)} limit.`);
      return;
    }

    setSelectedFile(file);
    if (localPreview) URL.revokeObjectURL(localPreview);
    if (file.type.startsWith("image/")) {
      setLocalPreview(URL.createObjectURL(file));
    } else {
      setLocalPreview(null);
    }
    onFileSelect?.(file);
  };

  const activePreview = localPreview ?? previewUrl ?? null;

  return (
    <div className={cn("w-full space-y-2", className)} {...props}>
      <div
        role="button"
        tabIndex={disabled ? -1 : 0}
        onClick={() => !disabled && inputRef.current?.click()}
        onKeyDown={(e) => {
          if (!disabled && (e.key === "Enter" || e.key === " ")) {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          if (disabled) return;
          const file = e.dataTransfer.files?.[0] ?? null;
          handleFile(file);
        }}
        className={cn(
          "group relative flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed p-6 text-center transition-all duration-200 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-violet-500/40",
          isDragging
            ? "border-violet-500 bg-violet-500/10"
            : "border-zinc-300 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/50 hover:border-violet-500/60 hover:bg-zinc-100/70 dark:hover:bg-zinc-900/80",
          disabled && "opacity-50 pointer-events-none cursor-not-allowed"
        )}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          disabled={disabled}
          className="hidden"
          onChange={(e) => handleFile(e.target.files?.[0] ?? null)}
        />

        {activePreview ? (
          <div className="relative h-24 w-24 overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-sm">
            <img
              src={activePreview}
              alt={selectedFile?.name ?? "Uploaded preview"}
              className="h-full w-full object-cover"
            />
          </div>
        ) : (
          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 text-zinc-500 group-hover:text-violet-500 transition-colors">
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" x2="12" y1="3" y2="15" />
            </svg>
          </div>
        )}

        <div className="space-y-1">
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-zinc-800 dark:text-zinc-200">
            {selectedFile ? selectedFile.name : label}
          </p>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            {selectedFile
              ? `${formatBytes(selectedFile.size)} • Click to replace`
              : description}
          </p>
        </div>

        {(selectedFile || activePreview) && !disabled && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (inputRef.current) inputRef.current.value = "";
              handleFile(null);
            }}
            className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-zinc-500 hover:border-rose-500/40 hover:text-rose-500 transition-colors cursor-pointer"
          >
            Remove
          </button>
        )}

        {typeof progress === "number" && progress > 0 && progress < 100 && (
          <div className="w-full max-w-xs overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800 h-1.5">
            <div
              className="h-full rounded-full bg-violet-600 dark:bg-violet-500 transition-all duration-200"
              style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
            />
          </div>
        )}
      </div>

      {error && (
        <p className="font-mono text-xs text-rose-600 dark:text-rose-400">
          {error}
        </p>
      )}
    </div>
  );
}
