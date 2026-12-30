"use client";

import type { ComponentProps } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../lib/cn";
import { buttonVariants, type ButtonProps } from "./button";

/**
 * YaYKit originals — Sticker, Confetti and Stamp.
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
        thin: "border-[3px]",
        thick: "border-[6px]",
      },
      tilt: { none: "", left: "-rotate-3", right: "rotate-3" },
      peel: {
        true: [
          "hover:shadow-[0_2px_2px_rgb(var(--yay-shadow-ink)/0.08),0_16px_28px_-10px_rgb(var(--yay-shadow-ink)/0.45)]",
        ],
        false: "",
      },
    },
    defaultVariants: { shape: "rounded", edge: "thick", tilt: "none", peel: false },
  },
);

export interface StickerProps extends ComponentProps<"div">, VariantProps<typeof stickerVariants> {}

/** Sticker — wraps anything in a die-cut white edge and soft drop. */
export const Sticker = ({ shape, edge, tilt, peel, className, ...props }: StickerProps) => <div data-slot="sticker" className={cn(stickerVariants({ shape, edge, tilt, peel }), className)} {...props} />;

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
export const confetti = ({
  x,
  y,
  count = 36,
  colors = CONFETTI_COLORS,
  spread = 220,
  container,
}: ConfettiOptions = {}) => {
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
};

export interface ConfettiButtonProps extends ButtonProps {
  confettiOptions?: Omit<ConfettiOptions, "x" | "y">;
}

/** A Button that bursts confetti from itself when pressed. */
export const ConfettiButton = ({ confettiOptions, onClick, variant = "sunny", size, tilt, className, ...props }: ConfettiButtonProps) => (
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

/* ---- Stamp ------------------------------------------------------------------------------ */

export const stampVariants = cva(
  [
    "relative inline-flex max-w-full select-none items-center justify-center text-center wrap-anywhere rounded-[10px] border-[3px] px-3 py-1 max-w-full wrap-anywhere",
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

export interface StampProps extends ComponentProps<"span">, VariantProps<typeof stampVariants> {
  /** Thump onto the page when it appears. */
  animate?: boolean;
}

/** Stamp — a rubber-stamp label: APPROVED, SOLD OUT, NEW… */
export const Stamp = ({ tone, size, angle, animate = true, className, ...props }: StampProps) => (
  <span
    data-slot="stamp"
    className={cn(stampVariants({ tone, size, angle }), animate && "animate-yay-thump motion-reduce:animate-none", className)}
    {...props}
  />
);
