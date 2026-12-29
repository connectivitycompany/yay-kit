"use client";

import { useRef, useState } from "react";
import { Button, cn } from "@yaykit/ui";

/* A call to action with a hole in it. Drag the last piece in, or press the button. */
const piece = "M200 100h38c-6-22 30-30 30-6 0 3-1 5-2 6h34v38c22-6 30 30 6 30-3 0-5-1-6-2v34h-34c4 24-34 24-30 0h-36v-36c-24 6-24-34 0-30z";
const Scene = () => (
  <>
    <path d="M0 0h500v300H0z" fill="#f6c667" /><circle cx="372" cy="92" r="46" fill="#e4572e" /><path d="M0 190l90-80 70 60 100-104 120 120 60-46 60 50v110H0z" fill="#5f8f86" /><path d="M0 226q120-50 250-10t250-20v104H0z" fill="#2f6b5c" />
    <path d="M196 214v-60l34-28 34 28v60z" fill="#fff3da" /><path d="M186 158l44-38 44 38" fill="none" stroke="#8f2a1d" strokeWidth="12" strokeLinejoin="round" /><path d="M220 214v-30h20v30z" fill="#8f2a1d" /><path d="M230 214c-10 30-40 40-60 86h90c0-46-10-60-10-86z" fill="#f1d9a6" />
  </>
);

const MissingPiece = () => {
  const [home, setHome] = useState(false);
  const board = useRef<SVGSVGElement>(null), bit = useRef<SVGGElement>(null), grab = useRef<{ x: number; y: number } | null>(null), off = useRef({ x: 162, y: 62 });
  const place = (x: number, y: number) => { off.current = { x, y }; if (bit.current) bit.current.style.transform = `translate(${x}px, ${y}px) rotate(${Math.min(1, Math.hypot(x, y) / 120) * 9}deg)`; };
  const fit = () => {
    const el = bit.current, from = el?.style.transform;
    place(0, 0);
    setHome(true);
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) el?.animate({ transform: [from || "translate(162px, 62px) rotate(9deg)", "translate(0px, 0px) rotate(0deg)"] }, { duration: 420, easing: "cubic-bezier(.3,1.35,.5,1)" });
  };
  return (
    <section className="overflow-hidden bg-canvas px-5 py-20 text-fg sm:px-12 lg:py-28">
      <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[1fr_1.25fr] lg:gap-16">
        <div>
          <h2 className="m-0 max-w-[10ch] font-display text-[clamp(2.5rem,6.5vw,5rem)] font-extrabold leading-[0.93] tracking-[-0.05em]">{home ? "There you are." : "We're one short"}</h2>
          <p aria-live="polite" className="m-0 mt-5 max-w-[34ch] text-xl text-fg-muted">{home ? "Now it's a picture. Come and see the house, the kettle's on." : "Nine people, one house in the hills, and an empty chair at breakfast. Put the last piece in."}</p>
          <div className="mt-7 flex flex-wrap gap-3">{home ? <><Button asChild size="lg"><a href="#join">Join us</a></Button><Button size="lg" variant="ghost" onClick={() => { setHome(false); place(162, 62); }}>Take it out again</Button></> : <Button size="lg" onClick={fit}>Put it in for me</Button>}</div>
        </div>
        <svg ref={board} viewBox="0 0 500 300" role="img" aria-label={home ? "A finished jigsaw of a house in the hills" : "A jigsaw of a house in the hills, with one piece missing"} className="block w-full select-none overflow-visible">
          <defs><clipPath id="missing-all"><rect width="500" height="300" rx="14" /></clipPath><clipPath id="missing-bit"><path d={piece} /></clipPath></defs>
          <g clipPath="url(#missing-all)"><Scene /><path d="M100 0v38a12 12 0 0 1 0 24v76a12 12 0 0 0 0 24v76a12 12 0 0 1 0 24v38M400 0v38a12 12 0 0 0 0 24v76a12 12 0 0 1 0 24v76a12 12 0 0 0 0 24v38M0 100h38a12 12 0 0 1 24 0h138M300 100h138a12 12 0 0 0 24 0h38M0 200h38a12 12 0 0 0 24 0h138M300 200h138a12 12 0 0 1 24 0h38M200 0v38a12 12 0 0 1 0 24v38M300 0v38a12 12 0 0 0 0 24v38M200 200v38a12 12 0 0 0 0 24v38M300 200v38a12 12 0 0 1 0 24v38" fill="none" stroke="#000" strokeOpacity=".16" strokeWidth="2" /></g>
          <path d={piece} className={cn("fill-canvas stroke-line transition-opacity duration-300", home && "opacity-0")} strokeWidth="2" />
          <g ref={bit} className={cn("touch-none [transform-origin:250px_150px]", !home && "cursor-grab active:cursor-grabbing")} style={{ transform: "translate(162px, 62px) rotate(9deg)" }}
            onPointerDown={(e) => { if (home) return; e.currentTarget.setPointerCapture(e.pointerId); const k = 500 / board.current!.clientWidth; grab.current = { x: e.clientX * k - off.current.x, y: e.clientY * k - off.current.y }; }}
            onPointerMove={(e) => { const g = grab.current; if (!g) return; const k = 500 / board.current!.clientWidth; place(Math.max(-210, Math.min(210, e.clientX * k - g.x)), Math.max(-110, Math.min(110, e.clientY * k - g.y))); }}
            onPointerUp={() => { if (!grab.current) return; grab.current = null; if (Math.hypot(off.current.x, off.current.y) < 34) fit(); }}
            onPointerCancel={() => { grab.current = null; }}>
            <g className={cn("transition-[filter] duration-300", !home && "[filter:drop-shadow(0_6px_6px_rgb(0_0_0/0.35))]")}><g clipPath="url(#missing-bit)"><Scene /></g><path d={piece} fill="none" stroke="#fff" strokeOpacity={home ? 0.15 : 0.7} strokeWidth="2.5" /></g>
          </g>
        </svg>
      </div>
    </section>
  );
};

export default MissingPiece;
