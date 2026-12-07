"use client";

import * as React from "react";
import { Dialog as DialogPrimitive } from "radix-ui";
import { cn } from "../lib/cn";
import { usePortalContainer } from "./utilities";

/**
 * Masonry — items of different heights packed into columns (CSS columns, so
 * reading order stays the DOM order). MasonryGallery adds pictures that open
 * large in a lightbox, with ← → to step through them.
 */

export interface MasonryProps extends React.ComponentProps<"div"> {
  /** Column count, or the minimum column width in px (`{ minWidth: 220 }`). */
  columns?: number | { minWidth: number };
  gap?: number;
}

export function Masonry({ columns = { minWidth: 220 }, gap = 16, className, style, children, ...props }: MasonryProps) {
  return (
    <div
      data-slot="masonry"
      className={cn("[&>*]:mb-(--masonry-gap) [&>*]:break-inside-avoid", className)}
      style={{
        columns: typeof columns === "number" ? columns : `${columns.minWidth}px`,
        columnGap: gap,
        ["--masonry-gap" as string]: `${gap}px`,
        ...style,
      }}
      {...props}
    >
      {children}
    </div>
  );
}

export interface GalleryImage {
  src: string;
  alt: string;
  width: number;
  height: number;
  caption?: React.ReactNode;
}

export interface MasonryGalleryProps extends Omit<MasonryProps, "children"> {
  images: GalleryImage[];
  labels?: { open?: (alt: string) => string; previous?: string; next?: string; close?: string; position?: (i: number, n: number) => string };
}

export function MasonryGallery({ images, labels: l, ...props }: MasonryGalleryProps) {
  const labels = {
    open: (alt: string) => `Open ${alt}`,
    previous: "Previous picture",
    next: "Next picture",
    close: "Close",
    position: (i: number, n: number) => `${i} of ${n}`,
    ...l,
  };
  const [index, setIndex] = React.useState<number | null>(null);
  const portal = usePortalContainer();
  const n = images.length;
  const step = (d: number) => setIndex((i) => (i === null ? i : (i + d + n) % n));
  const current = index === null ? null : images[index]!;

  return (
    <>
      <Masonry {...props}>
        {images.map((img, i) => (
          <figure key={img.src + i} className="m-0">
            <button
              type="button"
              onClick={() => setIndex(i)}
              aria-label={labels.open(img.alt)}
              className={cn(
                "group block w-full overflow-hidden rounded-[16px] border-[5px] border-edge bg-sunken shadow-sticker",
                i % 3 === 0 ? "-rotate-1" : i % 3 === 1 ? "rotate-1" : "",
                "transition-[rotate,translate,box-shadow] duration-(--yay-duration-base) ease-pop hover:-translate-y-1 hover:rotate-0 hover:shadow-sticker-lift motion-reduce:rotate-0 motion-reduce:hover:translate-y-0",
                "outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-3 focus-visible:outline-focus",
              )}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img.src} alt="" width={img.width} height={img.height} loading="lazy" className="block h-auto w-full" />
            </button>
            {img.caption ? <figcaption className="mt-1.5 px-1 text-xs text-fg-muted">{img.caption}</figcaption> : null}
          </figure>
        ))}
      </Masonry>

      <DialogPrimitive.Root open={index !== null} onOpenChange={(o) => !o && setIndex(null)}>
        <DialogPrimitive.Portal container={portal}>
          <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-ink/80 animate-yay-fade-in motion-reduce:animate-none" />
          <DialogPrimitive.Content
            onKeyDown={(e) => {
              const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
              if (e.key === "ArrowRight") step(rtl ? -1 : 1);
              if (e.key === "ArrowLeft") step(rtl ? 1 : -1);
            }}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-3 p-4 outline-none sm:p-10"
          >
            {current ? (
              <>
                <DialogPrimitive.Title className="sr-only">{current.alt}</DialogPrimitive.Title>
                <DialogPrimitive.Description className="sr-only">{labels.position(index! + 1, n)}</DialogPrimitive.Description>
                <figure className="m-0 flex flex-col items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    key={current.src}
                    src={current.src}
                    alt={current.alt}
                    width={current.width}
                    height={current.height}
                    className="block h-auto animate-yay-pop-in rounded-[18px] border-[6px] border-[#fff] bg-[#fff] object-contain shadow-sticker-lift motion-reduce:animate-none"
                    // as big as fits: limited by width, or by height through the aspect ratio
                    style={{
                      aspectRatio: `${current.width} / ${current.height}`,
                      width: `min(92vw, 1100px, calc((100dvh - 10rem) * ${current.width / current.height}))`,
                    }}
                  />
                  {current.caption ? <figcaption className="max-w-prose text-center text-sm text-[#fff]">{current.caption}</figcaption> : null}
                </figure>
                <div className="flex items-center gap-3">
                  <LightboxBtn label={labels.previous} onClick={() => step(-1)} d="M15 6l-6 6 6 6" />
                  <span className="min-w-16 text-center font-display text-sm font-bold tabular-nums text-[#fff]">{labels.position(index! + 1, n)}</span>
                  <LightboxBtn label={labels.next} onClick={() => step(1)} d="M9 6l6 6-6 6" />
                </div>
                <DialogPrimitive.Close
                  aria-label={labels.close}
                  className="absolute end-4 top-4 grid size-11 place-items-center rounded-full border-[3px] border-[#fff] bg-ink text-[#fff] shadow-sticker outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus"
                >
                  <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true">
                    <path d="M6 6l12 12M18 6L6 18" />
                  </svg>
                </DialogPrimitive.Close>
              </>
            ) : null}
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>
    </>
  );
}

function LightboxBtn({ label, onClick, d }: { label: string; onClick: () => void; d: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="grid size-11 place-items-center rounded-full border-[3px] border-[#fff] bg-accent text-on-accent shadow-sticker transition-[rotate] duration-(--yay-duration-quick) hover:-rotate-6 outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus"
    >
      <svg viewBox="0 0 24 24" className="size-5 rtl:-scale-x-100" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={d} />
      </svg>
    </button>
  );
}
