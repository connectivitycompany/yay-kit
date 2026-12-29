import { cn } from "@yaykit/ui";

/* Your site map on a signpost. Works as a menu page, a footer or a 404. */
const ways = [
  { name: "Trails", far: "12 walks", href: "#trails", bg: "#d9a441", ink: "#23201d" },
  { name: "Huts & beds", far: "40 min", href: "#huts", bg: "#fff6e3", ink: "#23201d" },
  { name: "Today's weather", far: "look up", href: "#weather", bg: "#c8402e", ink: "#ffffff" },
  { name: "Rent boots", far: "€9 a day", href: "#boots", bg: "#2f6b5c", ink: "#ffffff" },
  { name: "Help, I'm lost", far: "call us", href: "#help", bg: "#fff6e3", ink: "#23201d" },
];

const Signpost = () => (
  <section className="relative isolate overflow-hidden bg-[#bfe0ea] px-5 pt-16 text-[#23201d] sm:px-12 lg:pt-20">
    <svg aria-hidden="true" viewBox="0 0 1200 400" preserveAspectRatio="xMidYMax slice" className="absolute inset-x-0 bottom-0 -z-1 h-[62%] w-full"><path d="M0 220l180-150 130 110 170-180 230 210 150-120 340 200v210H0z" fill="#7fa9b3" /><path d="M430 53l50-53 62 57-34 12-28-18-24 20z" fill="#fff" /><path d="M0 300q300-120 620-30t580-40v170H0z" fill="#6f9d5c" /><path d="M0 350q340-70 700-14t500-20v84H0z" fill="#4f7f49" /></svg>
    <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[1fr_1.1fr]">
      <div className="lg:pt-10"><h2 className="m-0 max-w-[9ch] font-display text-[clamp(2.75rem,8vw,6rem)] font-extrabold leading-[0.9] tracking-[-0.055em]">Which way now?</h2><p className="m-0 mt-5 max-w-[32ch] text-xl">Everything is signposted. If you still get lost, that&apos;s how we found the good places.</p></div>
      <nav aria-label="Ways to go" className="relative mx-auto w-full max-w-lg pb-24 pt-10">
        <span aria-hidden="true" className="absolute bottom-0 left-1/2 top-0 w-7 -translate-x-1/2 rounded-t-[10px] bg-[linear-gradient(90deg,#8a5b36,#a9743f_45%,#6d4426)]" />
        <ul className="relative m-0 flex list-none flex-col gap-4 p-0">
          {ways.map((w, i) => {
            const right = i % 2 === 0;
            return (
              <li key={w.name} className={cn("w-[92%] drop-shadow-[0_4px_3px_rgb(0_0_0/0.25)] sm:w-[86%]", right ? "self-end" : "self-start")} style={{ rotate: `${[-2, 1.5, -1, 2, -1.5][i]}deg` }}>
                <a href={w.href} className={cn("group flex min-h-16 items-center gap-4 text-2xl no-underline outline-none transition-[filter] duration-300 hover:brightness-108 focus-visible:underline focus-visible:decoration-4 focus-visible:underline-offset-4", right ? "ps-6 pe-12" : "flex-row-reverse ps-6 pe-12 text-end [direction:ltr]")} style={{ background: w.bg, color: w.ink, clipPath: right ? "polygon(0 0, calc(100% - 28px) 0, 100% 50%, calc(100% - 28px) 100%, 0 100%, 10px 50%)" : "polygon(100% 0, 28px 0, 0 50%, 28px 100%, 100% 100%, calc(100% - 10px) 50%)", paddingInline: right ? "1.75rem 3rem" : "3rem 1.75rem" }}>
                  <strong className="flex-1 font-display font-extrabold tracking-[-0.03em]">{w.name}</strong><span className="shrink-0 text-lg">{w.far}</span>
                </a>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  </section>
);

export default Signpost;
