"use client";

import { Fragment, useId, useMemo, type ComponentProps, type ReactNode } from "react";
import { cn } from "../lib/cn";

/* ==========================================================================
   UploadQueue — uploads with progress, pause, cancel and retry
   ========================================================================== */

export interface Upload {
  id: string;
  name: string;
  /** Bytes. */
  size: number;
  /** 0–100. */
  progress: number;
  status: "queued" | "uploading" | "paused" | "done" | "error";
  error?: string;
}

export interface UploadQueueProps extends ComponentProps<"section"> {
  uploads: Upload[];
  onCancel?: (id: string) => void;
  onRetry?: (id: string) => void;
  onPauseToggle?: (id: string) => void;
  onClearDone?: () => void;
  title?: string;
  locale?: string;
}

const formatBytes = (n: number, locale?: string) => {
  const units = ["B", "KB", "MB", "GB", "TB"];
  let i = 0;
  let v = n;
  while (v >= 1024 && i < units.length - 1) { v /= 1024; i++; }
  return `${new Intl.NumberFormat(locale, { maximumFractionDigits: v < 10 && i ? 1 : 0 }).format(v)} ${units[i]}`;
};

export const fileIcon = (name: string) => {
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  if (["png", "jpg", "jpeg", "gif", "webp", "svg", "heic"].includes(ext)) return "🖼️";
  if (["mp4", "mov", "webm"].includes(ext)) return "🎬";
  if (["mp3", "wav", "m4a"].includes(ext)) return "🎵";
  if (["pdf"].includes(ext)) return "📕";
  if (["zip", "rar", "7z"].includes(ext)) return "🗜️";
  if (["xls", "xlsx", "csv", "numbers"].includes(ext)) return "📊";
  if (["ppt", "pptx", "key"].includes(ext)) return "📽️";
  if (["fig", "sketch", "psd", "ai"].includes(ext)) return "🎨";
  return "📄";
};

const statusWord = { queued: "Waiting", uploading: "Uploading", paused: "Paused", done: "Uploaded", error: "Failed" } as const;

/**
 * UploadQueue — every upload with its own progress bar (a real progressbar
 * with "45%, 1.2 MB of 2.6 MB"), plus pause, cancel and retry. Failures say
 * why in words. The summary line is announced as uploads finish.
 */
export const UploadQueue = ({ uploads, onCancel, onRetry, onPauseToggle, onClearDone, title = "Uploads", locale, className, ...props }: UploadQueueProps) => {
  const id = useId();
  const done = uploads.filter((u) => u.status === "done").length;
  const failed = uploads.filter((u) => u.status === "error").length;
  const active = uploads.filter((u) => u.status === "uploading" || u.status === "queued").length;
  const btn = "grid size-8 shrink-0 place-items-center rounded-full text-sm outline-none hover:bg-sunken focus-visible:outline-2 focus-visible:outline-focus";
  return (
    <section aria-labelledby={id} data-slot="upload-queue" className={cn("flex flex-col gap-2 rounded-card border-2 border-line bg-surface p-3 text-fg", className)} {...props}>
      <div className="flex flex-wrap items-center gap-2 px-1">
        <h3 id={id} className="m-0 flex-1 basis-24 text-sm font-bold">{title}</h3>
        <span role="status" className="text-xs text-fg-muted max-w-full wrap-anywhere">
          {active ? `${active} uploading · ` : ""}{done} of {uploads.length} done{failed ? ` · ${failed} failed` : ""}
        </span>
        {onClearDone && done ? <button type="button" onClick={onClearDone} className="rounded-[min(var(--yay-radius-pill),0.875rem)] px-2 py-0.5 text-xs font-semibold outline-none hover:bg-sunken focus-visible:outline-2 focus-visible:outline-focus min-w-0 wrap-anywhere">Clear done</button> : null}
      </div>
      <ul className="m-0 flex list-none flex-col gap-1 p-0">
        {uploads.map((u) => (
          <li key={u.id} className="flex items-center gap-3 rounded-[12px] px-2 py-2 hover:bg-sunken/50">
            <span aria-hidden="true" className="text-xl">{fileIcon(u.name)}</span>
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <span className="flex items-baseline gap-2">
                <span className="min-w-0 flex-1 truncate text-sm font-semibold">{u.name}</span>
                <span className={cn("shrink-0 text-xs max-w-full wrap-anywhere", u.status === "error" ? "font-semibold text-danger" : u.status === "done" ? "text-success" : "text-fg-muted")}>
                  {u.status === "done" ? "✓ " : u.status === "error" ? "! " : ""}{statusWord[u.status]}
                </span>
              </span>
              {u.status === "error" ? (
                <span className="text-xs text-danger">{u.error ?? "Something went wrong."}</span>
              ) : u.status === "done" ? (
                <span className="text-xs text-fg-muted max-w-full wrap-anywhere">{formatBytes(u.size, locale)}</span>
              ) : (
                <>
                  <div
                    role="progressbar"
                    aria-label={u.name}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={Math.round(u.progress)}
                    aria-valuetext={`${Math.round(u.progress)}%, ${formatBytes((u.size * u.progress) / 100, locale)} of ${formatBytes(u.size, locale)}${u.status === "paused" ? ", paused" : ""}`}
                    className="h-1.5 overflow-hidden rounded-pill bg-sunken"
                  >
                    <div className={cn("h-full rounded-pill transition-[width] duration-300 motion-reduce:transition-none", u.status === "paused" ? "bg-fg-muted" : "bg-primary")} style={{ width: `${u.progress}%` }} />
                  </div>
                  <span aria-hidden="true" className="text-xs tabular-nums text-fg-muted">{Math.round(u.progress)}% · {formatBytes((u.size * u.progress) / 100, locale)} of {formatBytes(u.size, locale)}</span>
                </>
              )}
            </div>
            {(u.status === "uploading" || u.status === "paused") && onPauseToggle ? (
              <button type="button" className={btn} aria-label={`${u.status === "paused" ? "Resume" : "Pause"} ${u.name}`} onClick={() => onPauseToggle(u.id)}><span aria-hidden="true">{u.status === "paused" ? "▶" : "⏸"}</span></button>
            ) : null}
            {u.status === "error" && onRetry ? (
              <button type="button" className={btn} aria-label={`Try ${u.name} again`} onClick={() => onRetry(u.id)}><span aria-hidden="true">↻</span></button>
            ) : null}
            {u.status !== "done" && onCancel ? (
              <button type="button" className={btn} aria-label={`Cancel ${u.name}`} onClick={() => onCancel(u.id)}><span aria-hidden="true">✕</span></button>
            ) : null}
          </li>
        ))}
      </ul>
    </section>
  );
};

/* ==========================================================================
   UpvoteButton — vote for an idea
   ========================================================================== */

export interface UpvoteButtonProps extends Omit<ComponentProps<"button">, "onChange"> {
  count: number;
  voted: boolean;
  onVotedChange: (voted: boolean) => void;
  /** What's being voted on, for the accessible name. */
  label: string;
  locale?: string;
}

/** UpvoteButton — a toggle that says what it votes for and the count ("Vote for Dark mode, 42 votes"). */
export const UpvoteButton = ({ count, voted, onVotedChange, label, locale, className, ...props }: UpvoteButtonProps) => {
  const n = new Intl.NumberFormat(locale, { notation: count >= 10_000 ? "compact" : "standard" }).format(count);
  return (
    <button
      type="button"
      data-slot="upvote-button"
      aria-pressed={voted}
      aria-label={`Vote for ${label}, ${count} ${count === 1 ? "vote" : "votes"}`}
      onClick={() => onVotedChange(!voted)}
      className={cn(
        "flex w-14 shrink-0 flex-col items-center justify-center gap-0.5 rounded-[14px] border-2 py-2 font-bold outline-none transition-colors focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus",
        voted ? "border-primary bg-primary text-on-primary" : "border-line bg-surface text-fg hover:border-fg",
        className,
      )}
      {...props}
    >
      <span aria-hidden="true" className="text-xs leading-none">▲</span>
      <span aria-hidden="true" className="text-sm tabular-nums leading-none">{n}</span>
    </button>
  );
};

/* ==========================================================================
   DiffViewer — what changed in a file
   ========================================================================== */

export interface DiffLine { kind: "same" | "add" | "del"; text: string; oldNo?: number; newNo?: number }

/** Line diff (longest common subsequence) — fine for files up to a few thousand lines. */
export const diffLines = (oldText: string, newText: string): DiffLine[] => {
  const a = oldText.split("\n");
  const b = newText.split("\n");
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));
  for (let i = m - 1; i >= 0; i--) for (let j = n - 1; j >= 0; j--) dp[i]![j] = a[i] === b[j] ? dp[i + 1]![j + 1]! + 1 : Math.max(dp[i + 1]![j]!, dp[i]![j + 1]!);
  const out: DiffLine[] = [];
  let i = 0;
  let j = 0;
  while (i < m && j < n) {
    if (a[i] === b[j]) { out.push({ kind: "same", text: a[i]!, oldNo: i + 1, newNo: j + 1 }); i++; j++; }
    else if (dp[i + 1]![j]! >= dp[i]![j + 1]!) { out.push({ kind: "del", text: a[i]!, oldNo: i + 1 }); i++; }
    else { out.push({ kind: "add", text: b[j]!, newNo: j + 1 }); j++; }
  }
  while (i < m) { out.push({ kind: "del", text: a[i]!, oldNo: i + 1 }); i++; }
  while (j < n) { out.push({ kind: "add", text: b[j]!, newNo: j + 1 }); j++; }
  return out;
};

export interface DiffViewerProps extends ComponentProps<"section"> {
  filename: string;
  oldText: string;
  newText: string;
  /** Extra rows under a line, keyed by "new:12" or "old:7" (e.g. comment threads). */
  annotations?: Record<string, ReactNode>;
  /** Shows a “+” on each line to start a comment. */
  onAddComment?: (lineKey: string, line: DiffLine) => void;
}

/**
 * DiffViewer — a unified diff in a real table: old and new line numbers, and
 * added / removed lines marked with + / − and said in words, not only by
 * colour. Lines can carry comment threads.
 */
export const DiffViewer = ({ filename, oldText, newText, annotations = {}, onAddComment, className, ...props }: DiffViewerProps) => {
  const lines = useMemo(() => diffLines(oldText, newText), [oldText, newText]);
  const adds = lines.filter((l) => l.kind === "add").length;
  const dels = lines.filter((l) => l.kind === "del").length;
  const id = useId();
  return (
    <section aria-labelledby={id} data-slot="diff-viewer" className={cn("overflow-hidden rounded-card border-2 border-line bg-surface text-fg", className)} {...props}>
      <header className="flex items-center gap-3 border-b-2 border-line bg-sunken px-4 py-2">
        <h3 id={id} className="m-0 min-w-0 flex-1 truncate font-mono text-sm font-bold">{filename}</h3>
        <span className="text-xs font-semibold"><span className="text-success">+{adds}</span> <span className="text-danger">−{dels}</span><span className="sr-only"> ({adds} lines added, {dels} removed)</span></span>
      </header>
      <div className="relative overflow-x-auto">
        <table className="w-full border-collapse font-mono text-[13px] leading-6">
          <caption className="sr-only">Changes in {filename}</caption>
          <thead className="sr-only"><tr><th scope="col">Old line</th><th scope="col">New line</th><th scope="col">Change</th><th scope="col">Code</th></tr></thead>
          <tbody>
            {lines.map((l, k) => {
              const lineKey = l.newNo ? `new:${l.newNo}` : `old:${l.oldNo}`;
              const note = annotations[lineKey];
              return (
                <Fragment key={k}>
                  <tr className={cn("group", l.kind === "add" && "bg-success/12", l.kind === "del" && "bg-danger/10")}>
                    <td className="w-12 select-none border-e border-line px-2 text-end text-fg-muted">{l.oldNo ?? ""}</td>
                    <td className="w-12 select-none border-e border-line px-2 text-end text-fg-muted">{l.newNo ?? ""}</td>
                    <td className="relative w-6 select-none text-center font-bold">
                      {onAddComment ? (
                        <button type="button" aria-label={l.newNo ? `Comment on line ${l.newNo}` : `Comment on removed line ${l.oldNo}`} onClick={() => onAddComment(lineKey, l)} className="absolute inset-0 m-auto grid size-5 place-items-center rounded-[5px] bg-primary text-xs text-on-primary opacity-0 outline-none group-hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-focus">+</button>
                      ) : null}
                      <span aria-hidden="true" className={cn(l.kind === "add" && "text-success", l.kind === "del" && "text-danger")}>{l.kind === "add" ? "+" : l.kind === "del" ? "−" : ""}</span>
                      <span className="sr-only">{l.kind === "add" ? "added" : l.kind === "del" ? "removed" : ""}</span>
                    </td>
                    <td className="whitespace-pre px-2">{l.text || " "}</td>
                  </tr>
                  {note ? (
                    <tr><td colSpan={4} className="border-y border-line bg-canvas px-4 py-3 font-sans text-sm">{note}</td></tr>
                  ) : null}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
};
