"use client";

import { useRef, type CSSProperties, type PointerEvent } from "react";
import { Button } from "@yaykit/ui";

/* A dark room. Your pointer is the torch, and there's more on the wall than you think. */
const finds = ["A key that fits nothing", "Somebody's birthday, 1974", "The good biscuits", "Page 212", "A second door", "Eleven left gloves", "The map, upside down", "A radio, still warm"];

const TorchLight = () => {
  const ref = useRef<HTMLElement>(null);
  const aim = (e: PointerEvent) => {
    const box = ref.current!.getBoundingClientRect();
    ref.current!.style.setProperty("--x", `${e.clientX - box.left}px`);
    ref.current!.style.setProperty("--y", `${e.clientY - box.top}px`);
  };
  const beam = "radial-gradient(circle clamp(9rem, 22vw, 16rem) at var(--x) var(--y), #000 55%, transparent)";
  return (
    <section ref={ref} onPointerMove={aim} onPointerDown={aim} style={{ "--x": "76%", "--y": "30%" } as CSSProperties} className="relative isolate grid min-h-[min(44rem,92vh)] content-end overflow-hidden bg-[#121117] px-5 py-14 text-[#f7f3ea] sm:px-12 lg:py-20">
      {/* what the torch finds */}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-accent text-on-accent" style={{ maskImage: beam, WebkitMaskImage: beam }}>
        <ul className="m-0 grid h-full list-none grid-cols-2 place-items-center gap-4 p-8 lg:grid-cols-4">
          {finds.map((f, i) => <li key={f} className="max-w-[8em] text-center font-display text-2xl font-extrabold leading-tight" style={{ rotate: `${((i * 7) % 11) - 5}deg` }}>{f}</li>)}
        </ul>
      </div>
      <div className="pointer-events-none flex max-w-2xl flex-col items-start gap-6 bg-[#121117] shadow-[0_0_2.5rem_2.5rem_#121117]">
        <h1 className="m-0 font-display text-[clamp(2.75rem,8vw,6.5rem)] font-extrabold leading-[0.9] tracking-[-0.055em]">Bring a torch</h1>
        <p className="m-0 max-w-[34ch] text-xl">Ninety minutes in a locked archive with up to six friends. Move the light around, there&apos;s more in here.</p>
        <Button size="lg" variant="sunny" className="pointer-events-auto" asChild><a href="#book">Book a room</a></Button>
      </div>
    </section>
  );
};

export default TorchLight;
