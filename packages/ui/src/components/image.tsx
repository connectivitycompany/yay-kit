"use client";

import { useEffect, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "../lib/cn";

/**
 * Image — an <img> with a loading outline, a friendly fallback when the file
 * fails, and optional frames:
 *   frame="sticker"  → die-cut white edge and soft drop, slightly tilted
 *   frame="snapshot" → instant-photo look with a caption strip at the bottom
 */

export interface ImageProps extends Omit<ComponentProps<"img">, "alt"> {
  /** Required: describe the image, or "" if it's purely decorative. */
  alt: string;
  frame?: "none" | "sticker" | "snapshot";
  /** e.g. "4 / 3" or "1". Keeps space reserved before the image loads. */
  ratio?: string;
  caption?: ReactNode;
  tilt?: "left" | "right" | "none";
  fallback?: ReactNode;
  containerClassName?: string;
}

export const Image = ({
  alt,
  frame = "none",
  ratio,
  caption,
  tilt = "none",
  fallback,
  className,
  containerClassName,
  onLoad,
  onError,
  src,
  ...props
}: ImageProps) => {
  const [state, setState] = useState<"loading" | "loaded" | "error">(src ? "loading" : "error");
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    setState(src ? "loading" : "error");
  }, [src]);

  // images already in cache can finish before React attaches onLoad
  useEffect(() => {
    const img = imgRef.current;
    if (img?.complete && img.naturalWidth > 0) setState("loaded");
  }, [src]);

  const tiltClass = tilt === "left" ? "-rotate-2" : tilt === "right" ? "rotate-2" : "";

  const picture = (
    <div
      className={cn(
        "relative overflow-hidden bg-sunken",
        frame === "none" && "rounded-[16px]",
        frame === "sticker" && "rounded-[18px]",
        frame === "snapshot" && "rounded-[4px]",
      )}
      style={ratio ? { aspectRatio: ratio } : undefined}
    >
      {state !== "error" ? (
        <img
          ref={imgRef}
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          onLoad={(e) => {
            setState("loaded");
            onLoad?.(e);
          }}
          onError={(e) => {
            setState("error");
            onError?.(e);
          }}
          className={cn(
            "block size-full object-cover transition-opacity duration-300",
            state === "loaded" ? "opacity-100" : "opacity-0",
            className,
          )}
          {...props}
        />
      ) : null}
      {state === "loading" ? (
        <span aria-hidden="true" className="absolute inset-2 rounded-[12px] border-2 border-dashed border-line animate-yay-breathe motion-reduce:animate-none" />
      ) : null}
      {state === "error" ? (
        <span
          role={alt ? "img" : undefined}
          aria-label={alt || undefined}
          aria-hidden={alt ? undefined : true}
          className="absolute inset-0 grid place-items-center p-4 text-center"
        >
          {fallback ?? (
            <span className="flex flex-col items-center gap-2 text-fg-muted">
              <svg viewBox="0 0 24 24" className="size-8" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="3" y="4" width="18" height="16" rx="3" />
                <circle cx="9" cy="10" r="2" />
                <path d="M3 17l5-4 4 3 3-2 6 4M4 4l16 16" />
              </svg>
              {alt ? <span className="line-clamp-2 text-xs font-semibold">{alt}</span> : null}
            </span>
          )}
        </span>
      ) : null}
    </div>
  );

  if (frame === "none" && !caption) {
    return (
      <div data-slot="image" data-state={state} className={cn("relative", tiltClass, containerClassName)}>
        {picture}
      </div>
    );
  }

  return (
    <figure
      data-slot="image"
      data-state={state}
      className={cn(
        "relative m-0 w-fit",
        frame === "sticker" && "rounded-[22px] border-[5px] border-edge bg-edge shadow-sticker-lift",
        frame === "snapshot" && "rounded-[6px] bg-[#fffdf8] p-3 pb-0 shadow-sticker-lift ring-1 ring-cutline",
        tiltClass,
        containerClassName,
      )}
    >
      {picture}
      {caption ? (
        <figcaption
          className={cn(
            "text-center",
            frame === "snapshot" ? "px-1 py-3 font-display text-sm font-bold text-[#1d1a2b]" : "px-1 pt-2 text-sm text-fg-muted",
          )}
        >
          {caption}
        </figcaption>
      ) : frame === "snapshot" ? (
        <div className="h-10" />
      ) : null}
    </figure>
  );
};
