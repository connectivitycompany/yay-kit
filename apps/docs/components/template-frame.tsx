"use client";

import { useEffect, useRef, useState } from "react";

/** A live template demo in an iframe, shrunk to fit its box. Decorative: hidden from AT, not focusable. */
export function TemplateMiniature({ src, title, width = 1280, height = 800 }: { src: string; title: string; width?: number; height?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.3);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setScale(e!.contentRect.width / width));
    ro.observe(el);
    return () => ro.disconnect();
  }, [width]);
  return (
    <div ref={ref} aria-hidden="true" className="relative w-full overflow-hidden" style={{ height: height * scale }}>
      <iframe
        src={src}
        title={title}
        tabIndex={-1}
        loading="lazy"
        className="pointer-events-none absolute left-0 top-0 origin-top-left border-0"
        style={{ width, height, transform: `scale(${scale})` }}
      />
    </div>
  );
}

/** The interactive preview on a template page, with a page switcher. */
export function TemplatePreview({ base, pages, name }: { base: string; pages: { label: string; path: string }[]; name: string }) {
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
      <iframe key={src} src={src} title={`${name} live demo`} className="h-[42rem] w-full border-0 bg-canvas" />
    </div>
  );
}
