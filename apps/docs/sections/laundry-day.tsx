"use client";

import { useEffect, useRef } from "react";

/* Customer logos, hung out to dry. Brush past and they swing. */
const shirts = [
  { name: "Olive & Oat", colour: "#7c8f4a", mark: <><ellipse cx="50" cy="54" rx="10" ry="15" fill="none" stroke="#fff" strokeWidth="4" /><circle cx="50" cy="60" r="4" fill="#fff" /></> },
  { name: "Pedal Post", colour: "#c8402e", mark: <><circle cx="38" cy="60" r="9" fill="none" stroke="#fff" strokeWidth="4" /><circle cx="63" cy="60" r="9" fill="none" stroke="#fff" strokeWidth="4" /><path d="M38 60l9-16h12l4 16M47 44l7 16" fill="none" stroke="#fff" strokeWidth="3.500" /></> },
  { name: "Nightjar", colour: "#2b3a5c", mark: <path d="M56 40a16 16 0 1 0 8 24 13 13 0 0 1-8-24z" fill="#fff" /> },
  { name: "Tidal", colour: "#2f8f9b", mark: <path d="M32 50q9-10 18 0t18 0M32 62q9-10 18 0t18 0" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" /> },
  { name: "Big Tent", colour: "#d99a2b", mark: <path d="M50 38l20 32H56l-6-14-6 14H30z" fill="#23201d" /> },
  { name: "Fern", colour: "#2f6b4f", mark: <path d="M50 74V40M50 50l12-8M50 50l-12-8M50 60l14-8M50 60l-14-8" stroke="#fff" strokeWidth="4.500" strokeLinecap="round" /> },
];

const LaundryDay = () => {
  const items = useRef<(HTMLLIElement | null)[]>([]);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const swing = shirts.map((_, i) => ({ a: 0, v: 0, i }));
    let raf = 0, last = performance.now(), seen = false, px = 0;
    const loop = (now: number) => {
      const dt = Math.min(0.04, (now - last) / 1000);
      last = now;
      for (const s of swing) { s.v += (-16 * s.a - 1.3 * s.v + Math.sin(now / 900 - s.i * 0.8) * 0.55) * dt; s.a += s.v * dt; const el = items.current[s.i]; if (el) el.style.rotate = `${s.a}rad`; }
      raf = seen ? requestAnimationFrame(loop) : 0;
    };
    const push = (e: PointerEvent) => { const fast = Math.max(-30, Math.min(30, e.clientX - px)); px = e.clientX; const i = items.current.findIndex((el) => el?.contains(e.target as Node)); if (i >= 0) swing[i]!.v = Math.max(-3, Math.min(3, swing[i]!.v - fast * 0.05)); };
    const watch = new IntersectionObserver(([e]) => { seen = e!.isIntersecting; if (seen && !raf) { last = performance.now(); raf = requestAnimationFrame(loop); } });
    if (items.current[0]) watch.observe(items.current[0].parentElement!);
    addEventListener("pointermove", push, { passive: true });
    return () => { cancelAnimationFrame(raf); watch.disconnect(); removeEventListener("pointermove", push); };
  }, []);
  return (
    <section className="overflow-hidden bg-[#cfe5ee] py-20 text-[#1c2f38] lg:py-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-12"><h2 className="m-0 max-w-[16ch] font-display text-[clamp(2.25rem,5.500vw,4.25rem)] font-extrabold leading-[0.95] tracking-[-0.05em]">They wear us on their sleeve</h2><p className="m-0 mt-4 max-w-[40ch] text-xl">Six of the four hundred small companies whose uniforms we wash every week.</p></div>
      <div className="relative mt-12">
        <svg aria-hidden="true" viewBox="0 0 1200 60" preserveAspectRatio="none" className="absolute inset-x-0 top-0 h-14 w-full"><path d="M0 4q600 44 1200 0" fill="none" stroke="#1c2f38" strokeWidth="3" vectorEffect="non-scaling-stroke" /></svg>
        <ul className="relative m-0 mx-auto grid max-w-6xl list-none grid-cols-3 gap-x-2 gap-y-10 px-4 pt-6 lg:grid-cols-6">
          {shirts.map((s, i) => (
            <li key={s.name} ref={(el) => { items.current[i] = el; }} className="relative origin-top text-center">
              <span aria-hidden="true" className="absolute left-[32%] top-[-3%] z-1 h-7 w-2 rounded-[2px] bg-[#c99a5b]" /><span aria-hidden="true" className="absolute left-[64%] top-[-3%] z-1 h-7 w-2 rounded-[2px] bg-[#c99a5b]" />
              <svg viewBox="0 0 100 112" aria-hidden="true" className="block w-full drop-shadow-[0_6px_4px_rgb(0_0_0/0.18)]"><path d="M30 4h12q8 8 16 0h12l26 18-11 20-12-6v66q-23 5-46 0V36l-12 6L4 22z" fill={s.colour} />{s.mark}<path d="M27 36c3 20 1 40 3 62" stroke="#000" strokeOpacity=".14" strokeWidth="3" fill="none" /></svg>
              <span className="font-display text-lg font-extrabold">{s.name}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default LaundryDay;
