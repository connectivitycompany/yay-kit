"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { cn } from "@yaykit/ui";

interface LiveFrameProps {
  src: string;
  title: string;
  /** Previews in cards are pictures, not something to click or tab into. */
  still?: boolean;
  className?: string;
  style?: CSSProperties;
  onReady?: () => void;
}

/** A live page in a frame: a drawing of a page shimmers while it loads, then the real one comes into focus. */
export const LiveFrame = ({ src, title, still = false, className, style, onReady }: LiveFrameProps) => {
  const [phase, setPhase] = useState<"empty" | "loading" | "ready" | "settled">("empty");
  const told = useRef(false);

  // added after hydration, so its load event is never missed
  useEffect(() => setPhase((p) => (p === "empty" ? "loading" : p)), []);

  const show = useCallback(() => {
    if (told.current) return;
    told.current = true;
    setPhase("ready");
    onReady?.();
  }, [onReady]);

  useEffect(() => {
    if (phase === "loading") {
      const late = setTimeout(show, 10_000);
      return () => clearTimeout(late);
    }
    if (phase === "ready") {
      const done = setTimeout(() => setPhase("settled"), 900);
      return () => clearTimeout(done);
    }
  }, [phase, show]);

  return (
    <div className={cn("relative overflow-hidden bg-sunken", className)}>
      {phase === "settled" ? null : <FrameLoader />}
      {phase === "empty" ? null : (
        <iframe
          src={src}
          title={title}
          tabIndex={still ? -1 : undefined}
          onLoad={show}
          data-ready={phase === "loading" ? undefined : ""}
          className={cn("live-frame absolute left-0 top-0 border-0 bg-canvas", still ? "pointer-events-none origin-top-left" : "size-full")}
          style={style}
        />
      )}
    </div>
  );
};

/** A page drawn in a few blocks, with a light passing over it. */
export const FrameLoader = () => (
  <div aria-hidden="true" className="frame-loader absolute inset-0 grid place-items-center overflow-hidden">
    <div className="flex w-3/5 flex-col items-center gap-[6%] [&>span]:rounded-pill [&>span]:bg-fg/10">
      <span className="h-3 w-1/4" />
      <span className="h-6 w-full" />
      <span className="h-6 w-2/3" />
      <span className="mt-2 h-2.5 w-4/5" />
      <span className="mt-2 h-8 w-1/3 !bg-primary/25" />
    </div>
  </div>
);
