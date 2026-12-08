"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../lib/cn";
import { buttonVariants, type ButtonProps } from "./button";

/**
 * YaYKit originals — Sticker, Confetti, Stamp and PeelReveal.
 * The pieces the rest of the kit is named after.
 */

/* ---- Sticker ---------------------------------------------------------------------- */

export const stickerVariants = cva(
  [
    // a sticker always has its die-cut paper edge, whatever the theme's shape style
    "relative inline-block border-[#fdfcf8] bg-surface bg-clip-padding",
    "shadow-[0_1px_1px_rgb(var(--yay-shadow-ink)/0.08),0_8px_18px_-8px_rgb(var(--yay-shadow-ink)/0.4)]",
    "transition-[translate,rotate,box-shadow] duration-(--yay-duration-base) ease-pop",
  ],
  {
    variants: {
      shape: {
        rounded: "rounded-[22px]",
        circle: "rounded-full",
        pill: "rounded-pill",
      },
      edge: {
        thin: "border-[3px] [--sticker-edge:3px]",
        thick: "border-[6px] [--sticker-edge:6px]",
      },
      tilt: { none: "", left: "-rotate-3", right: "rotate-3" },
      peel: {
        true: [
          "hover:-translate-y-1 hover:rotate-0 hover:shadow-[0_2px_2px_rgb(var(--yay-shadow-ink)/0.08),0_16px_28px_-10px_rgb(var(--yay-shadow-ink)/0.45)] motion-reduce:hover:translate-y-0",
          // the curled corner: the paper back of the sticker folds up over its own edge
          "after:pointer-events-none after:absolute after:-end-(--sticker-edge) after:-bottom-(--sticker-edge) after:size-0 after:rounded-tl-[8px] after:content-['']",
          "after:bg-[linear-gradient(135deg,#f4f1e8_0%,#fdfcf8_46%,rgb(0_0_0/0.12)_50%,transparent_54%)]",
          "after:shadow-[-2px_-2px_4px_rgb(var(--yay-shadow-ink)/0.16)]",
          "after:transition-[width,height] after:duration-(--yay-duration-base) after:ease-pop hover:after:size-6 motion-reduce:after:transition-none",
        ],
        false: "",
      },
    },
    defaultVariants: { shape: "rounded", edge: "thick", tilt: "none", peel: false },
  },
);

export interface StickerProps extends React.ComponentProps<"div">, VariantProps<typeof stickerVariants> {}

/** Sticker — wraps anything in a die-cut white edge and soft drop. */
export function Sticker({ shape, edge, tilt, peel, className, ...props }: StickerProps) {
  return <div data-slot="sticker" className={cn(stickerVariants({ shape, edge, tilt, peel }), className)} {...props} />;
}

/* ---- Confetti ------------------------------------------------------------------------- */

export interface ConfettiOptions {
  /** Viewport x/y in px (defaults to the centre). */
  x?: number;
  y?: number;
  count?: number;
  colors?: string[];
  /** How far pieces fly, in px. */
  spread?: number;
  /** Where to attach the pieces (defaults to document.body). */
  container?: HTMLElement;
}

const CONFETTI_COLORS = ["#f0492b", "#ffc531", "#3fc1a0", "#5aa9ff", "#e2569c"];
const SHAPES = ["circle", "square", "star", "strip"] as const;

/**
 * Fire a burst of sticker confetti. Does nothing for people who prefer
 * reduced motion. Pieces are decorative (aria-hidden) and clean themselves up.
 */
export function confetti({
  x,
  y,
  count = 36,
  colors = CONFETTI_COLORS,
  spread = 220,
  container,
}: ConfettiOptions = {}) {
  if (typeof window === "undefined") return;
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
  const host = container ?? document.body;
  const ox = x ?? window.innerWidth / 2;
  const oy = y ?? window.innerHeight / 2;
  const layer = document.createElement("div");
  layer.setAttribute("aria-hidden", "true");
  layer.dataset.slot = "confetti";
  Object.assign(layer.style, { position: "fixed", inset: "0", pointerEvents: "none", zIndex: "9999", overflow: "hidden" });

  for (let i = 0; i < count; i++) {
    const p = document.createElement("span");
    const angle = Math.random() * Math.PI * 2;
    const dist = spread * (0.35 + Math.random() * 0.65);
    const shape = SHAPES[i % SHAPES.length]!;
    const size = 8 + Math.random() * 8;
    const color = colors[i % colors.length]!;
    p.style.cssText = [
      "position:absolute",
      `left:${ox}px`,
      `top:${oy}px`,
      `width:${shape === "strip" ? size * 0.45 : size}px`,
      `height:${shape === "strip" ? size * 1.6 : size}px`,
      `background:${color}`,
      "border:2px solid #fff",
      "box-shadow:0 2px 3px rgb(0 0 0 / .18)",
      `border-radius:${shape === "circle" ? "50%" : "3px"}`,
      shape === "star" ? "clip-path:polygon(50% 0,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%)" : "",
      `--dx:${Math.cos(angle) * dist}px`,
      `--dy:${Math.sin(angle) * dist - spread * 0.35}px`,
      `--fall:${120 + Math.random() * 140}px`,
      `--rot:${(Math.random() - 0.5) * 900}deg`,
      `animation:yay-confetti ${900 + Math.random() * 700}ms cubic-bezier(.2,.7,.4,1) both`,
      `animation-delay:${Math.random() * 60}ms`,
    ].join(";");
    layer.appendChild(p);
  }
  host.appendChild(layer);
  window.setTimeout(() => layer.remove(), 1900);
}

export interface ConfettiButtonProps extends ButtonProps {
  confettiOptions?: Omit<ConfettiOptions, "x" | "y">;
}

/** A Button that bursts confetti from itself when pressed. */
export function ConfettiButton({ confettiOptions, onClick, variant = "sunny", size, tilt, className, ...props }: ConfettiButtonProps) {
  return (
    <button
      type="button"
      data-slot="confetti-button"
      className={cn(buttonVariants({ variant, size, tilt }), className)}
      onClick={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        confetti({ x: r.left + r.width / 2, y: r.top + r.height / 2, ...confettiOptions });
        onClick?.(e);
      }}
      {...props}
    />
  );
}

/* ---- Stamp ------------------------------------------------------------------------------ */

export const stampVariants = cva(
  [
    "relative inline-flex select-none items-center justify-center rounded-[10px] border-[3px] px-3 py-1",
    "font-display font-extrabold uppercase tracking-[0.12em]",
    // inner second ring, like a real rubber stamp
    "shadow-[inset_0_0_0_2px_currentColor] outline-2 outline-offset-2 outline-current",
    // worn ink texture (defined in styles.css)
    "yay-stamp-texture",
  ],
  {
    variants: {
      tone: {
        // mint mixed toward the text colour: darker on cream, lighter at night — readable in both
        approved: "border-current text-[color-mix(in_oklab,var(--yay-color-success)_55%,var(--yay-color-fg))]",
        rejected: "border-current text-danger",
        sold: "border-current text-fg",
        new: "border-current text-primary",
        draft: "border-current text-fg-muted",
      },
      size: { sm: "text-xs", md: "text-base", lg: "px-5 py-2 text-2xl" },
      angle: { left: "-rotate-12", right: "rotate-[8deg]", none: "" },
    },
    defaultVariants: { tone: "approved", size: "md", angle: "left" },
  },
);

export interface StampProps extends React.ComponentProps<"span">, VariantProps<typeof stampVariants> {
  /** Thump onto the page when it appears. */
  animate?: boolean;
}

/** Stamp — a rubber-stamp label: APPROVED, SOLD OUT, NEW… */
export function Stamp({ tone, size, angle, animate = true, className, ...props }: StampProps) {
  return (
    <span
      data-slot="stamp"
      className={cn(stampVariants({ tone, size, angle }), animate && "animate-yay-thump motion-reduce:animate-none", className)}
      {...props}
    />
  );
}

/* ---- PeelReveal --------------------------------------------------------------------------- */

export interface PeelRevealProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** What's hidden underneath (a code, a prize…). */
  children: React.ReactNode;
  /** What's printed on the sticker on top. */
  cover?: React.ReactNode;
  /** Button text for screen readers and keyboard users. */
  peelLabel?: string;
  revealed?: boolean;
  defaultRevealed?: boolean;
  onReveal?: () => void;
}

/**
 * PeelReveal — a sticker covers some content; peel it off (click, tap or
 * Enter) to reveal what's underneath. Focus moves to the revealed content.
 */
export function PeelReveal({
  children,
  cover = "Peel me",
  peelLabel = "Peel to reveal",
  revealed: revealedProp,
  defaultRevealed = false,
  onReveal,
  className,
  ...props
}: PeelRevealProps) {
  const [inner, setInner] = React.useState(defaultRevealed);
  const revealed = revealedProp ?? inner;
  const [peeling, setPeeling] = React.useState(false);
  const contentRef = React.useRef<HTMLDivElement>(null);
  const contentId = React.useId();

  function reveal() {
    if (revealed || peeling) return;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduced) finish();
    else setPeeling(true);
  }
  function finish() {
    setPeeling(false);
    if (revealedProp === undefined) setInner(true);
    onReveal?.();
    requestAnimationFrame(() => contentRef.current?.focus());
  }

  return (
    <div data-slot="peel-reveal" data-revealed={revealed ? "" : undefined} className={cn("relative isolate inline-grid", className)} {...props}>
      <div
        ref={contentRef}
        id={contentId}
        tabIndex={-1}
        aria-hidden={!revealed}
        className={cn(
          "col-start-1 row-start-1 grid place-items-center rounded-[20px] border-2 border-dashed border-line bg-sunken p-6 text-center outline-none",
          "focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-4 focus-visible:outline-focus",
          !revealed && "invisible",
        )}
      >
        {children}
      </div>
      {!revealed ? (
        <button
          type="button"
          onClick={reveal}
          aria-label={peelLabel}
          aria-controls={contentId}
          aria-expanded={false}
          onAnimationEnd={(e) => e.target === e.currentTarget && finish()}
          className={cn(
            "group/peel peel-cut relative z-10 col-start-1 row-start-1 grid place-items-center rounded-[20px] border-[5px] border-edge p-6",
            "duration-(--yay-duration-base) ease-pop [--yay-peel:30px] hover:[--yay-peel:46px] motion-reduce:hover:[--yay-peel:30px]",
            "bg-[repeating-linear-gradient(-45deg,var(--yay-color-accent)_0_14px,color-mix(in_oklab,var(--yay-color-accent)_80%,white)_14px_28px)]",
            "font-display text-xl font-extrabold text-on-accent shadow-sticker-lift",
            "outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-4 focus-visible:outline-focus",
            peeling ? "animate-yay-peel-off" : "transition-[translate,rotate,--yay-peel] hover:-translate-y-0.5 hover:-rotate-1 motion-reduce:hover:translate-y-0 motion-reduce:hover:rotate-0",
          )}
        >
          <span>{cover}</span>
          {/* lifted corner hint */}
          <span
            aria-hidden="true"
            className="absolute -bottom-[5px] -end-[5px] size-(--yay-peel) rounded-tl-[10px] bg-[linear-gradient(135deg,#fdfcf8_0%,#ece8dc_70%,#d9d4c6_100%)] [clip-path:polygon(0_0,100%_0,0_100%)] [filter:drop-shadow(-2px_-2px_3px_rgb(0_0_0/0.25))] rtl:-scale-x-100"
          />
        </button>
      ) : null}
    </div>
  );
}
