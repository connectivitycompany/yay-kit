import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/**
 * tailwind-merge needs to know about YaYKit's custom theme keys,
 * otherwise `shadow-sticker` and `shadow-none` wouldn't override each other.
 */
const twMerge = extendTailwindMerge({
  extend: {
    // Button and friends grow with their text (min-h-*). Your own h-* or size-* still sets the height.
    conflictingClassGroups: { h: ["min-h"], size: ["min-h"] },
    theme: {
      shadow: ["sticker", "sticker-lift", "sticker-press"],
      radius: ["sticker", "card", "pill"],
      ease: ["pop", "settle"],
      font: ["display", "body"],
      color: [
        "canvas",
        "surface",
        "sunken",
        "fg",
        "fg-muted",
        "line",
        "edge",
        "cutline",
        "primary",
        "primary-hover",
        "on-primary",
        "accent",
        "accent-hover",
        "on-accent",
        "success",
        "success-hover",
        "on-success",
        "danger",
        "on-danger",
        "focus",
        "ink",
        "sky",
        "berry",
      ],
    },
  },
});

export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));
