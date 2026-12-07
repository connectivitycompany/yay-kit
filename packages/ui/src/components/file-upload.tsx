"use client";

import * as React from "react";
import { cn } from "../lib/cn";
import { useLocale } from "./i18n";
import { AlertIcon } from "../lib/icons";
import { buttonVariants } from "./button";
import { useFieldControl, useFieldLabelId } from "./field";

/**
 * FileUpload — drop files onto the dashed sheet (it lifts when you drag over
 * it) or press the Browse button. Added files are listed as little stickers
 * with their size; refused files explain why.
 *
 * The drop zone is a mouse/touch extra — the Browse button is the real,
 * keyboard-accessible control, and it reads the Field for its label.
 */

export interface FileUploadProps extends Omit<React.ComponentProps<"input">, "type" | "value" | "defaultValue" | "onChange"> {
  files?: File[];
  onFilesChange?: (files: File[]) => void;
  /** Max size per file in bytes. */
  maxSize?: number;
  maxFiles?: number;
  heading?: React.ReactNode;
  hint?: React.ReactNode;
  browseLabel?: string;
  locale?: string;
}

export function formatBytes(bytes: number, locale?: string) {
  const units = ["byte", "kilobyte", "megabyte", "gigabyte"] as const;
  let i = 0;
  let n = bytes;
  while (n >= 1000 && i < units.length - 1) {
    n /= 1000;
    i++;
  }
  return new Intl.NumberFormat(locale, { style: "unit", unit: units[i], unitDisplay: "short", maximumFractionDigits: i ? 1 : 0 }).format(n);
}

function matchesAccept(file: File, accept?: string) {
  if (!accept) return true;
  return accept.split(",").some((rule) => {
    const r = rule.trim().toLowerCase();
    if (r.startsWith(".")) return file.name.toLowerCase().endsWith(r);
    if (r.endsWith("/*")) return file.type.startsWith(r.slice(0, -1));
    return file.type === r;
  });
}

export function FileUpload({
  files: filesProp,
  onFilesChange,
  maxSize,
  maxFiles,
  multiple = true,
  accept,
  heading = "Drop files here",
  hint,
  browseLabel = "Browse files",
  locale,
  className,
  disabled,
  ...props
}: FileUploadProps) {
  const controlProps = useFieldControl({ disabled, ...props }) as React.ComponentProps<"input">;
  const [inner, setInner] = React.useState<File[]>([]);
  const files = filesProp ?? inner;
  const [dragging, setDragging] = React.useState(false);
  const [errors, setErrors] = React.useState<string[]>([]);
  const [announce, setAnnounce] = React.useState("");
  const inputRef = React.useRef<HTMLInputElement>(null);
  const isDisabled = Boolean(controlProps.disabled);
  const activeLocale = useLocale(locale);
  // name the Browse button "<Field label>, Browse files"
  const labelId = useFieldLabelId();
  const browseId = React.useId();

  function add(list: FileList | File[]) {
    const incoming = Array.from(list);
    const ok: File[] = [];
    const bad: string[] = [];
    for (const f of incoming) {
      if (!matchesAccept(f, accept)) bad.push(`${f.name}: this file type isn’t accepted.`);
      else if (maxSize && f.size > maxSize) bad.push(`${f.name}: bigger than ${formatBytes(maxSize, activeLocale)}.`);
      else ok.push(f);
    }
    let next = multiple ? [...files, ...ok] : ok.slice(0, 1);
    if (maxFiles && next.length > maxFiles) {
      bad.push(`Only ${maxFiles} file${maxFiles > 1 ? "s" : ""} allowed.`);
      next = next.slice(0, maxFiles);
    }
    setErrors(bad);
    if (ok.length) {
      if (filesProp === undefined) setInner(next);
      onFilesChange?.(next);
      setAnnounce(`${ok.length} file${ok.length > 1 ? "s" : ""} added.`);
    }
  }

  function remove(i: number) {
    const f = files[i]!;
    const next = files.filter((_, k) => k !== i);
    if (filesProp === undefined) setInner(next);
    onFilesChange?.(next);
    setAnnounce(`${f.name} removed.`);
  }

  return (
    <div data-slot="file-upload" className={cn("flex w-full flex-col gap-3", className)}>
      <div
        onDragOver={(e) => {
          if (isDisabled) return;
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          if (!isDisabled) add(e.dataTransfer.files);
        }}
        data-dragging={dragging ? "" : undefined}
        className={cn(
          "flex flex-col items-center gap-3 rounded-card border-2 border-dashed border-line px-6 py-8 text-center",
          "transition-[border-color,background-color,translate,rotate,box-shadow] duration-(--yay-duration-base) ease-pop",
          "data-dragging:-translate-y-1 data-dragging:-rotate-1 data-dragging:border-solid data-dragging:border-edge data-dragging:bg-accent/25 data-dragging:shadow-sticker-lift",
          "motion-reduce:data-dragging:translate-y-0 motion-reduce:data-dragging:rotate-0",
          isDisabled && "opacity-55",
        )}
      >
        <span
          aria-hidden="true"
          className="grid size-14 -rotate-6 place-items-center rounded-[18px] border-[3px] border-edge bg-accent text-on-accent shadow-sticker"
        >
          <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 16V4 M7 9l5-5 5 5 M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" />
          </svg>
        </span>
        <div className="flex flex-col gap-1">
          <p className="font-display text-lg font-extrabold">{dragging ? "Let go to add them — yay!" : heading}</p>
          {hint ? <p className="text-sm text-fg-muted">{hint}</p> : null}
        </div>
        <button
          type="button"
          disabled={isDisabled}
          onClick={() => inputRef.current?.click()}
          aria-describedby={controlProps["aria-describedby"]}
          aria-labelledby={labelId ? `${labelId} ${browseId}` : undefined}
          id={controlProps.id}
          className={buttonVariants({ variant: "paper", size: "sm", tilt: "right" })}
        >
          <span id={browseId}>{browseLabel}</span>
        </button>
        <input
          ref={inputRef}
          type="file"
          tabIndex={-1}
          aria-hidden="true"
          className="sr-only"
          multiple={multiple}
          accept={accept}
          disabled={isDisabled}
          onChange={(e) => {
            if (e.target.files) add(e.target.files);
            e.target.value = "";
          }}
          {...{ name: props.name }}
        />
      </div>

      <p className="sr-only" aria-live="polite">{announce}</p>

      {errors.length ? (
        <ul role="alert" className="flex flex-col gap-1">
          {errors.map((err) => (
            <li key={err} className="flex items-start gap-1.5 text-sm font-semibold text-danger">
              <AlertIcon className="mt-px size-4 shrink-0" />
              {err}
            </li>
          ))}
        </ul>
      ) : null}

      {files.length ? (
        <ul aria-label="Added files" className="flex flex-col gap-2">
          {files.map((f, i) => (
            <li
              key={`${f.name}-${i}`}
              className={cn(
                "flex items-center gap-3 rounded-[14px] border-[3px] border-edge bg-surface p-2.5 shadow-sticker",
                i % 2 ? "rotate-[0.4deg]" : "-rotate-[0.4deg]",
                "motion-reduce:rotate-0",
              )}
            >
              <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-[10px] bg-sunken font-mono text-[0.6rem] font-bold uppercase text-fg-muted">
                {f.name.split(".").pop()?.slice(0, 4) || "file"}
              </span>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate font-semibold">{f.name}</span>
                <span className="text-xs text-fg-muted">{formatBytes(f.size, activeLocale)}</span>
              </span>
              <button
                type="button"
                onClick={() => remove(i)}
                aria-label={`Remove ${f.name}`}
                className="grid size-8 place-items-center rounded-full text-fg-muted transition-[background-color,rotate] hover:rotate-90 hover:bg-fg/8 hover:text-fg outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-focus motion-reduce:hover:rotate-0"
              >
                <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true">
                  <path d="M7 7l10 10M17 7L7 17" />
                </svg>
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
