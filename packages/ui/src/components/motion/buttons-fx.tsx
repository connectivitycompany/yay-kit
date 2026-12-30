"use client";

import { useEffect, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "../../lib/cn";
import { Button, buttonVariants, type ButtonProps } from "../button";
import { isCalm } from "./hooks";
import { RollingNumber } from "./text";

/* ---- RippleButton ------------------------------------------------------------ */

export type RippleButtonProps = Omit<ButtonProps, "asChild">;

/** RippleButton — a wave spreads from where you press. From the keyboard it starts in the middle. */
export const RippleButton = ({ className, children, onPointerDown, onClick, ...props }: RippleButtonProps) => {
  const [waves, setWaves] = useState<{ id: number; x: number; y: number; size: number }[]>([]);
  const id = useRef(0);
  const add = (el: HTMLElement, at?: { x: number; y: number }) => {
    if (isCalm(el)) return;
    const r = el.getBoundingClientRect();
    const x = at ? at.x - r.left : r.width / 2;
    const y = at ? at.y - r.top : r.height / 2;
    const size = 2 * Math.hypot(Math.max(x, r.width - x), Math.max(y, r.height - y));
    setWaves((w) => [...w.slice(-4), { id: id.current++, x, y, size }]);
  };
  return (
    <Button
      data-slot="ripple-button"
      className={className}
      onPointerDown={(e) => {
        add(e.currentTarget, { x: e.clientX, y: e.clientY });
        onPointerDown?.(e);
      }}
      onClick={(e) => {
        if (e.detail === 0) add(e.currentTarget);
        onClick?.(e);
      }}
      {...props}
    >
      <span aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]">
        {waves.map((w) => (
          <span
            key={w.id}
            data-fx=""
            className="yay-ripple absolute rounded-full bg-current"
            style={{ left: w.x - w.size / 2, top: w.y - w.size / 2, width: w.size, height: w.size }}
            onAnimationEnd={() => setWaves((all) => all.filter((o) => o.id !== w.id))}
          />
        ))}
      </span>
      {children}
    </Button>
  );
};

/* ---- FillButton -------------------------------------------------------------- */

const inkOf = {
  tomato: { bg: "bg-primary", text: "hover:text-on-primary focus-visible:text-on-primary" },
  sunny: { bg: "bg-accent", text: "hover:text-on-accent focus-visible:text-on-accent" },
  mint: { bg: "bg-success", text: "hover:text-on-success focus-visible:text-on-success" },
};

export interface FillButtonProps extends Omit<ButtonProps, "asChild" | "variant"> {
  /** The paint that rises. */
  fill?: keyof typeof inkOf;
}

/** FillButton — paint sloshes up from the bottom on hover or keyboard focus. */
export const FillButton = ({ fill = "tomato", className, children, ...props }: FillButtonProps) => (
  <Button variant="paper" data-slot="fill-button" className={cn("group/fill", inkOf[fill].text, className)} {...props}>
    <span aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-[calc(var(--yay-radius-sticker,14px)-3px)]">
      <span data-fx="" className={cn("yay-fill absolute left-1/2 top-full aspect-square w-[150%] rounded-[42%]", inkOf[fill].bg)} />
    </span>
    <span className="relative inline-flex items-center gap-2 max-w-full wrap-anywhere">{children}</span>
  </Button>
);

/* ---- FlipButton -------------------------------------------------------------- */

export interface FlipButtonProps extends Omit<ButtonProps, "asChild"> {
  /** Shown on hover and focus. Decorative: the button is still named by its children. */
  back: ReactNode;
  /** The edge the back comes from. */
  from?: "top" | "bottom" | "left" | "right";
}

/** FlipButton — turns over on hover to show a second message, e.g. “Get the pack” → “It's free”. */
export const FlipButton = ({ back, from = "bottom", variant = "solid", size, className, children, ...props }: FlipButtonProps) => {
  // the button's own transition would win over the flip's, so the faces name theirs here
  const face = cn(buttonVariants({ variant, size }), "pointer-events-none col-start-1 row-start-1 w-full transition-[transform,opacity] duration-[calc(460ms*var(--yay-motion-scale,1))] ease-pop");
  return (
    <button
      type="button"
      data-slot="flip-button"
      data-from={from}
      className={cn(
        "yay-flip-btn inline-grid select-none rounded-sticker outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-4 focus-visible:outline-focus",
        "disabled:pointer-events-none disabled:opacity-45",
        className,
      )}
      {...props}
    >
      <span data-fx="" className={cn(face, "yay-flip-front")}>{children}</span>
      <span data-fx="" aria-hidden="true" className={cn(face, "yay-flip-back", variant === "sunny" ? "bg-primary text-on-primary" : "bg-accent text-on-accent")}>{back}</span>
    </button>
  );
};

/* ---- RepoStars --------------------------------------------------------------- */

export interface RepoStarsProps extends Omit<ComponentProps<"a">, "href" | "children"> {
  /** "owner/name" on GitHub. */
  repo: string;
  /** Pass the count yourself (e.g. fetched on your server) and nothing is requested from the browser. */
  stars?: number;
  label?: string;
}

/** RepoStars — a GitHub link with the star count rolling in. If the count can't load, it's simply left out. */
export const RepoStars = ({ repo, stars, label = "Star", className, ...props }: RepoStarsProps) => {
  const [loaded, setLoaded] = useState<number>();
  useEffect(() => {
    if (stars !== undefined) return;
    const stop = new AbortController();
    fetch(`https://api.github.com/repos/${repo}`, { signal: stop.signal })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => typeof d?.stargazers_count === "number" && setLoaded(d.stargazers_count))
      .catch(() => {});
    return () => stop.abort();
  }, [repo, stars]);
  const count = stars ?? loaded;
  return (
    <a
      href={`https://github.com/${repo}`}
      target="_blank"
      rel="noopener noreferrer"
      data-slot="repo-stars"
      aria-label={`${label} ${repo} on GitHub${count === undefined ? "" : `, ${count.toLocaleString("en-US")} stars`} (opens in a new tab)`}
      className={cn(buttonVariants({ variant: "paper" }), "group/stars", className)}
      {...props}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" strokeWidth="2.2" strokeLinejoin="round" stroke="currentColor" className="fill-transparent transition-[fill,rotate] duration-300 ease-pop group-hover/stars:rotate-[72deg] group-hover/stars:fill-accent motion-reduce:rotate-0!">
        <path d="M12 3l2.7 5.7 6.3.8-4.6 4.3 1.2 6.2L12 17l-5.6 3 1.2-6.2L3 9.5l6.3-.8z" />
        {/* fills up as the count rolls in */}
        {count === undefined ? null : <path data-fx="" className="yay-star-fill fill-accent" d="M12 3l2.7 5.7 6.3.8-4.6 4.3 1.2 6.2L12 17l-5.6 3 1.2-6.2L3 9.5l6.3-.8z" />}
      </svg>
      {label}
      {count === undefined ? null : (
        <span className="border-s-2 border-line ps-2.5">
          <RollingNumber value={count} format={{ notation: "compact", maximumFractionDigits: 1 }} />
        </span>
      )}
    </a>
  );
};
