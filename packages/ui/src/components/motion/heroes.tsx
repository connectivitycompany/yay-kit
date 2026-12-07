"use client";

import * as React from "react";
import { cn } from "../../lib/cn";
import { useCalm, useScrollProgress } from "./hooks";

/* ---- DeviceScroll ------------------------------------------------------------ */

export interface DeviceScrollProps extends Omit<React.ComponentProps<"section">, "title"> {
  /** Shown above the device. */
  title?: React.ReactNode;
  /** The screen content (an image or a live UI). */
  children: React.ReactNode;
  device?: "laptop" | "tablet";
}

/** DeviceScroll — a screen that tilts up flat and grows as it scrolls into view. */
export function DeviceScroll({ title, children, device = "laptop", className, ...props }: DeviceScrollProps) {
  const ref = React.useRef<HTMLElement>(null);
  const calm = useCalm(ref);
  const p = useScrollProgress(ref);
  const t = calm ? 1 : Math.min(1, Math.max(0, (p - 0.1) / 0.45));
  return (
    <section ref={ref} data-slot="device-scroll" className={cn("flex flex-col items-center gap-10 py-16 [perspective:1200px]", className)} {...props}>
      {title ? <div className="text-center" style={{ translate: `0 ${(1 - t) * 30}px`, opacity: 0.4 + t * 0.6 }}>{title}</div> : null}
      <div className="w-full max-w-5xl" style={{ transform: `rotateX(${(1 - t) * 28}deg) scale(${0.88 + t * 0.12})`, transformOrigin: "50% 100%" }}>
        <div className={cn("overflow-hidden border-[10px] border-ink bg-ink shadow-sticker-lift", device === "laptop" ? "rounded-t-[26px]" : "rounded-[30px] border-[14px]")}>
          <div className="aspect-[16/10] overflow-hidden rounded-[10px] bg-surface [&>*]:size-full [&>*]:object-cover">{children}</div>
        </div>
        {device === "laptop" ? <div aria-hidden="true" className="mx-auto h-4 w-[106%] -translate-x-[3%] rounded-b-[16px] border-[3px] border-t-0 border-edge bg-sunken" /> : null}
      </div>
    </section>
  );
}

/* ---- MediaExpand ------------------------------------------------------------- */

export interface MediaExpandProps extends Omit<React.ComponentProps<"section">, "title" | "children"> {
  media: React.ReactNode;
  title: React.ReactNode;
  /** Shown once the media is full-size. */
  children?: React.ReactNode;
}

/** MediaExpand — a small picture that grows to fill the screen as you scroll, then the story continues. */
export function MediaExpand({ media, title, children, className, ...props }: MediaExpandProps) {
  const ref = React.useRef<HTMLElement>(null);
  const calm = useCalm(ref);
  const p = useScrollProgress(ref, "pinned");
  const t = calm ? 1 : Math.min(1, p / 0.7);
  return (
    <section ref={ref} data-slot="media-expand" className={cn("relative", className)} style={{ height: calm ? undefined : "220dvh" }} {...props}>
      <div className={cn("grid place-items-center overflow-hidden", calm ? "py-10" : "sticky top-0 h-dvh")}>
        <div
          className="relative overflow-hidden border-[#fff] shadow-sticker-lift [&>*]:size-full [&>*]:object-cover"
          style={{
            width: calm ? "min(100%, 64rem)" : `calc(${30 + t * 70}vw)`,
            height: calm ? "28rem" : `calc(${40 + t * 60}dvh)`,
            borderRadius: `${28 * (1 - t) + 4}px`,
            borderWidth: `${6 * (1 - t)}px`,
            rotate: `${-4 * (1 - t)}deg`,
          }}
        >
          {media}
        </div>
        <div className="pointer-events-none absolute inset-0 grid place-items-center px-6 text-center" style={{ opacity: calm ? 1 : 1 - Math.min(1, t * 1.6) }}>
          {title}
        </div>
        {children ? (
          <div className="absolute inset-x-0 bottom-10 flex justify-center px-6" style={{ opacity: calm ? 1 : Math.max(0, (p - 0.75) / 0.2) }}>
            {children}
          </div>
        ) : null}
      </div>
    </section>
  );
}

/* ---- ScrollMorph ------------------------------------------------------------- */

export interface ScrollMorphProps extends Omit<React.ComponentProps<"section">, "children"> {
  /** One panel per stage; the sticker shape morphs between them. */
  stages: { title: React.ReactNode; body?: React.ReactNode; tone: string }[];
}

const shapes = ["50%", "18%", "50% 50% 12% 50%", "30% 70% 70% 30% / 30% 30% 70% 70%"];

/** ScrollMorph — one big sticker that changes shape and colour as you scroll through the stages. */
export function ScrollMorph({ stages, className, ...props }: ScrollMorphProps) {
  const ref = React.useRef<HTMLElement>(null);
  const calm = useCalm(ref);
  const p = useScrollProgress(ref, "pinned");
  const i = Math.min(stages.length - 1, Math.floor(p * stages.length));
  const s = stages[i]!;
  return (
    <section ref={ref} data-slot="scroll-morph" className={cn("relative", className)} style={{ height: calm ? undefined : `${stages.length * 90}dvh` }} {...props}>
      <div className={cn("grid items-center gap-10 px-6 md:grid-cols-2", calm ? "py-10" : "sticky top-0 h-dvh")}>
        <div aria-hidden="true" className="grid place-items-center">
          <div
            className={cn("size-64 border-[8px] border-[#fff] shadow-sticker-lift transition-[border-radius,background-color,rotate] duration-700 ease-[var(--yay-ease-pop)] sm:size-80", s.tone)}
            style={{ borderRadius: shapes[i % shapes.length], rotate: `${(i % 2 ? 1 : -1) * 8}deg` }}
          />
        </div>
        <div aria-live="polite">
          <p className="m-0 font-mono text-sm text-fg-muted">{String(i + 1).padStart(2, "0")} / {String(stages.length).padStart(2, "0")}</p>
          <h3 key={i} className="m-0 mt-2 animate-yay-pop-in font-display text-4xl font-extrabold tracking-[-0.04em] motion-reduce:animate-none">{s.title}</h3>
          {s.body ? <p className="m-0 mt-3 max-w-[40ch] text-lg text-fg-muted">{s.body}</p> : null}
        </div>
      </div>
    </section>
  );
}
