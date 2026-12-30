"use client";

import { useEffect, useId, useRef, useState, type ComponentProps } from "react";
import { cn } from "../lib/cn";
import { CheckIcon } from "../lib/icons";
import { isCalm, motionScale, useInView } from "./motion/hooks";

/**
 * CodeBlock — code on a dark ink sticker, with an optional filename tab,
 * line numbers, highlighted lines and a copy button that says “Copied!”.
 *
 *   <CodeBlock filename="button.tsx" language="tsx" highlight={[2]} code={source} />
 */

export interface CodeBlockProps extends Omit<ComponentProps<"figure">, "children"> {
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
  /** Type the code out when it scrolls into view. It takes up its full size from the start, and Copy always copies all of it. */
  typing?: boolean;
}

export const CodeBlock = ({
  code,
  filename,
  language,
  lineNumbers = false,
  highlight = [],
  copyLabel = "Copy code",
  copiedLabel = "Copied!",
  onCopied,
  maxHeight = "28rem",
  typing = false,
  className,
  ...props
}: CodeBlockProps) => {
  const [copied, setCopied] = useState(false);
  const lines = code.replace(/\n$/, "").split("\n");
  const titleId = useId();
  const codeRef = useRef<HTMLElement>(null);
  const inView = useInView(codeRef);
  const [typed, setTyped] = useState(typing ? 0 : Infinity);
  const total = code.length;

  useEffect(() => {
    if (!typing || isCalm(codeRef.current)) return setTyped(Infinity);
    if (!inView) return;
    setTyped(0);
    // about 90 characters a second, but never longer than six seconds
    const ms = Math.min(6000, total * 11) * motionScale(codeRef.current);
    let raf = 0, t0 = 0;
    const step = (now: number) => {
      t0 ||= now;
      const n = ((now - t0) / ms) * total;
      setTyped(n >= total ? Infinity : Math.floor(n));
      if (n < total) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [typing, inView, total]);
  let passed = 0;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      onCopied?.(code);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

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
        {/* a long first line fades out before the button instead of running under it */}
        <span aria-hidden="true" className="pointer-events-none absolute end-0 top-0 z-[5] h-14 w-32 bg-linear-to-l from-[#1d1a2b] from-70% to-transparent rtl:bg-linear-to-r" />
        <button
          type="button"
          onClick={handleCopy}
          aria-label={copied ? copiedLabel : copyLabel}
          className={cn(
            "absolute end-3 top-3 z-10 inline-flex min-h-8 items-center gap-1.5 rounded-[10px] border-2 border-edge px-2.5 font-display text-xs font-bold shadow-sticker py-1 max-w-full wrap-anywhere",
            "transition-[background-color,rotate,scale] duration-(--yay-duration-base) ease-pop active:scale-95",
            copied ? "rotate-3 bg-success text-on-success" : "bg-accent text-on-accent hover:bg-accent-hover",
            "outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-[#ffd866]",
            "motion-reduce:rotate-0",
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
          <code ref={codeRef} className="grid min-w-max pe-24" data-language={language}>
            {lines.map((line, i) => {
              const n = i + 1;
              const hl = highlight.includes(n);
              const start = passed;
              passed += line.length + 1;
              const upTo = typed - start;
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
                  {upTo > line.length ? (
                    <span>{line || " "}</span>
                  ) : (
                    <span>
                      {upTo > 0 ? line.slice(0, upTo) : null}
                      {upTo >= 0 ? <span aria-hidden="true" className="-me-[2px] inline-block h-[1.1em] w-[2px] translate-y-[0.2em] bg-[#ffc531]" /> : null}
                      {/* not typed yet: takes its space, and screen readers can already read it */}
                      <span className="opacity-0">{line.slice(Math.max(0, upTo)) || " "}</span>
                    </span>
                  )}
                </span>
              );
            })}
          </code>
        </pre>
      </div>
    </figure>
  );
};
