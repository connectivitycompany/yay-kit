"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { FrameLoader, LiveFrame } from "./live-frame";

/* Each preview is a whole live page. Loading them all at once leaves every card empty for seconds,
   so they take turns: only those near the screen, a few at a time. */
const atOnce = 4;
let busy = 0;
const line: (() => void)[] = [];

const next = () => {
  while (busy < atOnce && line.length) {
    busy++;
    line.shift()!();
  }
};
const leave = (start: () => void) => {
  const i = line.indexOf(start);
  if (i >= 0) line.splice(i, 1);
};

export const TemplateMiniature = ({ src, title, width = 1280, height = 800 }: { src: string; title: string; width?: number; height?: number }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);
  const [started, setStarted] = useState(false);
  const holding = useRef(false);

  const release = useCallback(() => {
    if (!holding.current) return;
    holding.current = false;
    busy--;
    next();
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setScale(e!.contentRect.width / width));
    ro.observe(el);
    const start = () => {
      holding.current = true;
      near.disconnect();
      setStarted(true);
    };
    const near = new IntersectionObserver(([e]) => {
      leave(start);
      if (e!.isIntersecting) {
        line.push(start);
        next();
      }
    }, { rootMargin: "400px 0px" });
    near.observe(el);
    return () => {
      ro.disconnect();
      near.disconnect();
      leave(start);
      release();
    };
  }, [width, release]);

  return (
    <div ref={ref} aria-hidden="true" className="relative w-full overflow-hidden" style={{ aspectRatio: `${width} / ${height}` }}>
      {started && scale ? (
        <LiveFrame src={src} title={title} still className="size-full" style={{ width, height, transform: `scale(${scale})` }} onReady={release} />
      ) : (
        <FrameLoader />
      )}
    </div>
  );
};

export const TemplatePreview = ({ base, pages, name }: { base: string; pages: { label: string; path: string }[]; name: string }) => {
  const [path, setPath] = useState(pages[0]!.path);
  const src = `${base}${path}`;
  return (
    <div className="flex flex-col overflow-hidden rounded-card border-(length:--yay-edge-width) border-edge bg-surface shadow-sticker">
      <div className="flex flex-wrap items-center gap-2 border-b-2 border-dashed border-line bg-sunken px-3 py-2">
        <span aria-hidden="true" className="flex gap-1.5 pe-2">
          <span className="size-3 rounded-full bg-primary" />
          <span className="size-3 rounded-full bg-accent" />
          <span className="size-3 rounded-full bg-success" />
        </span>
        <div role="group" aria-label="Preview page" className="flex flex-wrap gap-1">
          {pages.map((p) => (
            <button
              key={p.path}
              type="button"
              aria-pressed={p.path === path}
              onClick={() => setPath(p.path)}
              className="rounded-pill px-3 py-1 text-sm font-semibold outline-none hover:bg-fg/6 aria-pressed:bg-accent aria-pressed:text-on-accent focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-1 focus-visible:outline-focus"
            >
              {p.label}
            </button>
          ))}
        </div>
        <a href={src} target="_blank" rel="noreferrer" className="ms-auto rounded-pill px-3 py-1 text-sm font-semibold underline decoration-primary decoration-2 underline-offset-2">
          Open in new tab ↗
        </a>
      </div>
      <LiveFrame key={src} src={src} title={`${name} live demo`} className="h-[42rem] w-full" />
    </div>
  );
};
