"use client";

import { useCallback, useEffect, useRef, useState, type ComponentProps } from "react";
import { cn } from "../lib/cn";
import { CheckIcon } from "../lib/icons";
import { buttonVariants } from "./button";
import { InputGroup, InputGroupInput } from "./input-group";

/**
 * Clipboard — copy text with one press. The button flips to a mint “Copied!”
 * sticker for a moment and the change is announced to screen readers.
 *
 *   <ClipboardButton value="yay-1234" />
 *   <ClipboardInput value="https://yaykit.dev/p/summer" label="Share link" />
 */

export const useClipboard = (timeout = 1600) => {
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = useCallback(
    async (text: string) => {
      try {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        setError(false);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setCopied(false), timeout);
        return true;
      } catch {
        setError(true);
        return false;
      }
    },
    [timeout],
  );
  return { copy, copied, error };
};

export interface ClipboardButtonProps extends Omit<ComponentProps<"button">, "value"> {
  value: string;
  copyLabel?: string;
  copiedLabel?: string;
  onCopied?: (value: string) => void;
  size?: "sm" | "md";
}

export const ClipboardButton = ({
  value,
  copyLabel = "Copy",
  copiedLabel = "Copied!",
  onCopied,
  size = "sm",
  className,
  children,
  ...props
}: ClipboardButtonProps) => {
  const { copy, copied, error } = useClipboard();
  return (
    <>
      <button
        type="button"
        data-slot="clipboard-button"
        data-copied={copied ? "" : undefined}
        onClick={async () => {
          if (await copy(value)) onCopied?.(value);
        }}
        className={cn(
          buttonVariants({ variant: copied ? "mint" : "sunny", size }),
          copied && "rotate-2 motion-reduce:rotate-0",
          className,
        )}
        {...props}
      >
        {copied ? <CheckIcon className="animate-yay-stamp motion-reduce:animate-none" /> : (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="8" y="8" width="12" height="12" rx="2.5" />
            <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" />
          </svg>
        )}
        {copied ? copiedLabel : (children ?? copyLabel)}
      </button>
      <span className="sr-only" aria-live="polite">
        {copied ? copiedLabel : error ? "Couldn’t copy. Select the text and copy it by hand." : ""}
      </span>
    </>
  );
};

export interface ClipboardInputProps extends Omit<ComponentProps<"div">, "children"> {
  value: string;
  /** Accessible name of the read-only field (use Field instead when you have a visible label). */
  label?: string;
  onCopied?: (value: string) => void;
}

export const ClipboardInput = ({ value, label, onCopied, className, ...props }: ClipboardInputProps) => (
  <InputGroup data-slot="clipboard-input" className={cn("pe-1.5", className)} {...props}>
    <InputGroupInput
      readOnly
      value={value}
      aria-label={label}
      onFocus={(e) => e.currentTarget.select()}
      className="font-mono text-sm"
    />
    <ClipboardButton value={value} onCopied={onCopied} className="min-h-8 max-w-1/2 shrink-0 py-0.5" />
  </InputGroup>
);
