"use client";

import { useState } from "react";
import { cn } from "../lib/cn";
import { buttonVariants, type ButtonProps } from "./button";
import { Spinner } from "./spinner";

/**
 * DownloadTrigger — a button that saves a file. Give it text, a Blob, a URL,
 * or an async function that builds the file (it shows a spinner meanwhile).
 *
 *   <DownloadTrigger data={csv} fileName="orders.csv" mimeType="text/csv">Export CSV</DownloadTrigger>
 *   <DownloadTrigger data={() => renderSheet()} fileName="sheet.png">Download sheet</DownloadTrigger>
 */

type DownloadData = string | Blob | (() => Promise<string | Blob> | string | Blob);

export interface DownloadTriggerProps extends Omit<ButtonProps, "asChild" | "onError"> {
  /** File contents, a Blob, or a function returning either. Ignored when `href` is set. */
  data?: DownloadData;
  /** Download an existing URL instead. */
  href?: string;
  fileName: string;
  mimeType?: string;
  onDownloaded?: () => void;
  onError?: (error: unknown) => void;
  preparingLabel?: string;
}

const save = (url: string, fileName: string) => {
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  a.rel = "noopener";
  document.body.appendChild(a);
  a.click();
  a.remove();
};

export const DownloadTrigger = ({
  data,
  href,
  fileName,
  mimeType = "application/octet-stream",
  onDownloaded,
  onError,
  preparingLabel = "Preparing…",
  variant = "paper",
  size,
  tilt,
  className,
  children,
  disabled,
  ...props
}: DownloadTriggerProps) => {
  const [busy, setBusy] = useState(false);

  const handleClick = async () => {
    try {
      if (href) {
        save(href, fileName);
      } else if (data !== undefined) {
        setBusy(true);
        const content = typeof data === "function" ? await data() : data;
        const blob = content instanceof Blob ? content : new Blob([content], { type: mimeType });
        const url = URL.createObjectURL(blob);
        save(url, fileName);
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      }
      onDownloaded?.();
    } catch (err) {
      onError?.(err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      type="button"
      data-slot="download-trigger"
      onClick={handleClick}
      disabled={disabled || busy}
      aria-busy={busy || undefined}
      className={cn(buttonVariants({ variant, size, tilt }), className)}
      {...props}
    >
      {busy ? (
        <Spinner size="sm" label={preparingLabel} />
      ) : (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 4v12 M7 11l5 5 5-5 M5 20h14" />
        </svg>
      )}
      {busy ? preparingLabel : children}
    </button>
  );
};
