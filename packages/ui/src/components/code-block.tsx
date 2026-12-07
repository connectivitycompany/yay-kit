"use client";

import * as React from "react";
import { cn } from "../lib/cn";
import { CheckIcon } from "../lib/icons";

/**
 * CodeBlock — code on a dark ink sticker, with an optional filename tab,
 * line numbers, highlighted lines and a copy button that says “Copied!”.
 *
 *   <CodeBlock filename="button.tsx" language="tsx" highlight={[2]} code={source} />
 */

export interface CodeBlockProps extends Omit<React.ComponentProps<"figure">, "children"> {
  code: string;
  filename?: string;
  language?: string;
  lineNumbers?: boolean;
  /** 1-based line numbers to highlight. */
  highlight?: number[];
  copyLabel?: string;
  copiedLabel?: string;
  onCopied?: (code: string) => void;
  maxHeight?: string;
}

export function CodeBlock({
  code,
  filename,
  language,
  lineNumbers = false,
  highlight = [],
  copyLabel = "Copy code",
  copiedLabel = "Copied!",
  onCopied,
  maxHeight = "28rem",
  className,
  ...props
}: CodeBlockProps) {
  const [copied, setCopied] = React.useState(false);
  const lines = code.replace(/\n$/, "").split("\n");
  const titleId = React.useId();

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      onCopied?.(code);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  }

  return (
    <figure
      data-slot="code-block"
      aria-labelledby={filename ? titleId : undefined}
      className={cn("relative m-0 flex flex-col", filename && "pt-7", className)}
      {...props}
    >
      {filename ? (
        <figcaption
          id={titleId}
          data-slot="code-block-title"
          className="absolute start-5 top-0 z-10 flex -rotate-1 items-center gap-2 rounded-t-[10px] border-[3px] border-b-0 border-edge bg-accent px-3 py-1 font-mono text-xs font-bold text-on-accent"
        >
          {filename}
          {language ? <span className="rounded-[4px] bg-on-accent/12 px-1 text-[0.65rem] uppercase">{language}</span> : null}
        </figcaption>
      ) : null}
      <div className="relative overflow-hidden rounded-card border-(length:--yay-edge-width) border-edge bg-[#1d1a2b] text-[#fff6e9] shadow-sticker">
        <button
          type="button"
          onClick={handleCopy}
          aria-label={copied ? copiedLabel : copyLabel}
          className={cn(
            "absolute end-3 top-3 z-10 inline-flex h-8 items-center gap-1.5 rounded-[10px] border-2 border-edge px-2.5 font-display text-xs font-bold shadow-sticker",
            "transition-[background-color,rotate,scale] duration-(--yay-duration-base) ease-pop active:scale-95",
            copied ? "rotate-3 bg-success text-on-success" : "bg-accent text-on-accent hover:-rotate-2",
            "outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-[#ffd866]",
            "motion-reduce:rotate-0 motion-reduce:hover:rotate-0",
          )}
        >
          {copied ? <CheckIcon className="size-3.5" /> : null}
          {copied ? copiedLabel : "Copy"}
        </button>
        <span className="sr-only" aria-live="polite">{copied ? copiedLabel : ""}</span>
        <pre
          tabIndex={0}
          className="overflow-auto py-5 font-mono text-[0.85rem] leading-relaxed outline-none [scrollbar-color:rgb(255_246_233/0.28)_transparent] focus-visible:outline-3 focus-visible:outline-dashed focus-visible:-outline-offset-4 focus-visible:outline-[#ffd866]"
          style={{ maxHeight }}
        >
          <code className="grid min-w-max pe-24" data-language={language}>
            {lines.map((line, i) => {
              const n = i + 1;
              const hl = highlight.includes(n);
              return (
                <span
                  key={i}
                  data-line={n}
                  data-highlighted={hl ? "" : undefined}
                  className={cn(
                    "flex ps-5",
                    hl && "bg-[#ffc531]/14 shadow-[inset_3px_0_0_#ffc531]",
                  )}
                >
                  {lineNumbers ? (
                    <span aria-hidden="true" className="me-5 inline-block w-6 shrink-0 select-none text-end text-[#fff6e9]/35">
                      {n}
                    </span>
                  ) : null}
                  <span>{line || " "}</span>
                </span>
              );
            })}
          </code>
        </pre>
      </div>
    </figure>
  );
}
