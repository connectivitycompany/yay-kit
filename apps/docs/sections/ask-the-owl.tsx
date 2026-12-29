"use client";

import { useEffect, useRef, useState } from "react";
import { Button, cn } from "@yaykit/ui";

/* An assistant you'd remember. The owl looks where you point, blinks, and answers. Swap `answer` for your own. */
const asked = [
  { q: "When are you open?", a: "Every night but Monday, from seven until the last person has finished their chapter.", words: ["open", "hour", "when", "time"] },
  { q: "Can I bring my dog?", a: "Please do. There's a water bowl by the travel section and a rule about barking at poetry.", words: ["dog", "cat", "pet"] },
  { q: "Do you buy old books?", a: "On Thursdays. Bring no more than one bag, and nothing that's been in a bath.", words: ["buy", "sell", "old", "used"] },
];
const answer = async (q: string) => {
  await new Promise((done) => setTimeout(done, 700));
  return asked.find((x) => x.words.some((w) => q.toLowerCase().includes(w)))?.a ?? "Hoo knows. Ask at the counter, they've been here longer than me.";
};

const AskTheOwl = () => {
  const [text, setText] = useState("");
  const [talk, setTalk] = useState<{ q: string; a: string } | null>(null);
  const [thinking, setThinking] = useState(false);
  const owl = useRef<SVGSVGElement>(null), eyes = useRef<(SVGGElement | null)[]>([]), turn = useRef(0);
  useEffect(() => {
    const look = (e: PointerEvent) => {
      const r = owl.current?.getBoundingClientRect();
      if (!r) return;
      const dx = e.clientX - r.left - r.width / 2, dy = e.clientY - r.top - r.height * 0.36, d = Math.hypot(dx, dy) || 1, far = Math.min(9, d / 22);
      eyes.current.forEach((g) => { if (g) g.style.translate = `${(dx / d) * far}px ${(dy / d) * far}px`; });
    };
    addEventListener("pointermove", look, { passive: true });
    return () => removeEventListener("pointermove", look);
  }, []);
  const ask = async (q: string) => {
    if (!q.trim()) return;
    const mine = ++turn.current;
    setText("");
    setTalk(null);
    setThinking(true);
    const a = await answer(q);
    if (mine !== turn.current) return;
    setThinking(false);
    setTalk({ q, a });
  };
  return (
    <section className="overflow-hidden bg-[#1c2540] px-5 pt-16 text-[#f7f1e1] sm:px-12 lg:pt-24">
      <div className="mx-auto grid max-w-6xl items-end grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[1.15fr_1fr]">
        <div className="min-w-0 pb-4 lg:pb-24">
          <h1 className="m-0 max-w-[12ch] font-display text-[clamp(2.500rem,7vw,5.25rem)] font-extrabold leading-[0.93] tracking-[-0.05em]">The bookshop that stays up late</h1>
          <form className="mt-8 flex max-w-xl gap-2 rounded-[18px] bg-[#f7f1e1] p-2" onSubmit={(e) => { e.preventDefault(); void ask(text); }}>
            <input value={text} onChange={(e) => setText(e.target.value)} aria-label="Ask the owl" placeholder="Ask the owl something" className="h-12 min-w-0 flex-1 rounded-[12px] bg-transparent px-4 text-lg text-[#1c2540] outline-none placeholder:text-[#5d6480] focus-visible:outline-3 focus-visible:-outline-offset-2 focus-visible:outline-dashed focus-visible:outline-[#1c2540]" />
            <Button type="submit" className="bg-[#1c2540] text-white hover:bg-[#33406a]">Ask</Button>
          </form>
          <div className="mt-4 flex flex-wrap gap-2">{asked.map((x) => <button key={x.q} type="button" onClick={() => void ask(x.q)} className="min-h-11 cursor-pointer rounded-pill border-2 border-[#f7f1e1]/35 px-4 font-semibold outline-none transition-colors hover:border-[#f7f1e1] hover:bg-[#f7f1e1]/10 focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-dashed focus-visible:outline-[#f7f1e1]">{x.q}</button>)}</div>
        </div>
        <div className="relative mx-auto w-full max-w-sm">
          <div aria-live="polite" className="relative min-h-36">{talk || thinking ? <div className="absolute inset-x-0 bottom-3 animate-yay-pop-in rounded-[22px] bg-[#f7f1e1] p-5 text-lg text-[#1c2540] motion-reduce:animate-none">{talk ? <><span className="sr-only">{talk.q} </span>{talk.a}</> : "Hoo…"}<span aria-hidden="true" className="absolute -bottom-3 left-1/2 size-7 -translate-x-1/2 rotate-45 bg-[#f7f1e1]" /></div> : null}</div>
          <svg ref={owl} viewBox="0 0 300 270" aria-hidden="true" className="relative block w-full">
            <path d="M52 60c-4-22-8-40-2-54 22 4 36 16 48 26q52-12 104 0c12-10 26-22 48-26 6 14 2 32-2 54 14 26 18 58 18 96 0 70-34 118-116 118S34 226 34 156c0-38 4-70 18-96z" fill="#8a5b36" />
            <path d="M92 156q58-26 116 0c8 60-14 104-58 104s-66-44-58-104z" fill="#e6c795" /><path d="M118 184l12 12 12-12M158 184l12 12 12-12M138 214l12 12 12-12" fill="none" stroke="#8a5b36" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M40 130c-14 40-8 90 24 116 10-40 6-84-24-116zM260 130c14 40 8 90-24 116-10-40-6-84 24-116z" fill="#6d4426" />
            {[104, 196].map((cx, i) => <g key={cx}><circle cx={cx} cy="98" r="45" fill="#f2deb8" /><circle cx={cx} cy="98" r="34" fill="#f0b429" /><g ref={(g) => { eyes.current[i] = g; }} className="transition-[translate] duration-100 ease-out motion-reduce:transition-none"><circle cx={cx} cy="98" r="20" fill="#1d1a1a" /><circle cx={cx + 7} cy="90" r="6" fill="#fff" /></g><path d={`M${cx - 46} 98a46 46 0 0 1 92 0z`} fill="#6d4426" className={cn("origin-[50%_0] transition-[scale] duration-200 [transform-box:fill-box] motion-reduce:transition-none", thinking ? "scale-y-100" : "scale-y-[0.28]")} /></g>)}
            <path d="M138 116h24l-12 26z" fill="#e2722b" />
            <path d="M0 258h300v12H0z" fill="#4a2f1d" /><path d="M108 248v18M120 248v18M132 248v18M168 248v18M180 248v18M192 248v18" stroke="#e2722b" strokeWidth="8" strokeLinecap="round" />
          </svg>
        </div>
      </div>
    </section>
  );
};

export default AskTheOwl;
