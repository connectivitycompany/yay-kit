"use client";

import { useState } from "react";
import { cn } from "@yaykit/ui";

/* Service status as a five-day forecast. Give each day a `sky` and it draws the rest. */
type Sky = "sun" | "cloud" | "rain" | "storm";
const days: { day: string; sky: Sky; late: number; say: string }[] = [
  { day: "Monday", sky: "sun", late: 1, say: "Clear roads and a full crew. Parcels before lunch." },
  { day: "Tuesday", sky: "cloud", late: 6, say: "The bridge is one lane until noon. Mostly fine, a few slow ones." },
  { day: "Wednesday", sky: "rain", late: 14, say: "Market day in the old town. Allow an extra hour." },
  { day: "Thursday", sky: "storm", late: 38, say: "A strike at the depot. We're sending what we can by bicycle." },
  { day: "Friday", sky: "sun", late: 2, say: "Back to normal, with yesterday's parcels first." },
];
const looks: Record<Sky, { bg: string; ink: string; name: string }> = { sun: { bg: "#8fd0ea", ink: "#12303d", name: "On time" }, cloud: { bg: "#b9cbd4", ink: "#12303d", name: "Slightly slow" }, rain: { bg: "#58788c", ink: "#ffffff", name: "Slow" }, storm: { bg: "#2c3448", ink: "#ffffff", name: "Stormy" } };
const puff = "M46 78a24 24 0 0 1 2-48 34 34 0 0 1 64-6 27 27 0 0 1 8 54z";
const Icon = ({ sky, className }: { sky: Sky; className?: string }) => (
  <svg viewBox="0 0 160 130" aria-hidden="true" className={className}>
    {sky === "sun" || sky === "cloud" ? <g transform={sky === "cloud" ? "translate(34 -14) scale(.8)" : undefined}><circle cx="80" cy="64" r="32" fill="#f7bf3a" />{Array.from({ length: 10 }, (_, i) => <path key={i} d="M80 20V6" transform={`rotate(${i * 36} 80 64)`} stroke="#f7bf3a" strokeWidth="8" strokeLinecap="round" />)}</g> : null}
    {sky !== "sun" ? <path d={puff} fill={sky === "storm" ? "#8591a8" : "#ffffff"} transform="translate(-4 14)" /> : null}
    {sky === "rain" ? <path d="M52 102l-7 18M78 102l-7 18M104 102l-7 18" stroke="#a9dcf2" strokeWidth="7" strokeLinecap="round" /> : null}
    {sky === "storm" ? <path d="M84 84l-18 26h16l-8 20 28-30H84l10-16z" fill="#f7bf3a" /> : null}
  </svg>
);

const WeatherReport = () => {
  const [at, setAt] = useState(0);
  const d = days[at]!, look = looks[d.sky];
  return (
    <section className="overflow-hidden px-5 py-20 transition-colors duration-700 motion-reduce:transition-none sm:px-12 lg:py-28" style={{ background: look.bg, color: look.ink }}>
      <div className="mx-auto max-w-6xl">
        <div className="grid items-center gap-8 md:grid-cols-[1.3fr_1fr]">
          <div><h2 className="m-0 text-xl font-semibold">Will my parcel come?</h2><div aria-live="polite" className="min-h-64"><p className="m-0 mt-3 font-display text-[clamp(3rem,9vw,7.5rem)] font-extrabold leading-[0.88] tracking-[-0.06em]">{look.name}</p><p className="m-0 mt-6 max-w-[34ch] text-2xl">{d.say}</p></div></div>
          <div key={d.sky} className="animate-yay-fade-in motion-reduce:animate-none"><Icon sky={d.sky} className="mx-auto w-full max-w-xs" /></div>
        </div>
        <div role="group" aria-label="Forecast" className="mt-10 grid grid-cols-5 gap-1.5 sm:gap-3">
          {days.map((x, i) => <button key={x.day} type="button" aria-pressed={i === at} aria-label={`${x.day}: ${looks[x.sky].name}, ${x.late}% late`} onClick={() => setAt(i)} className={cn("flex min-w-0 cursor-pointer flex-col items-center rounded-[16px] px-1 py-4 text-[#12303d] outline-none transition-colors duration-300 focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-dashed focus-visible:outline-current", i === at ? "bg-white" : "bg-white/55 hover:bg-white/75")}><span className="font-bold"><span className="sm:hidden">{x.day.slice(0, 2)}</span><span className="max-sm:hidden">{x.day}</span></span><span className={cn("my-2 w-full max-w-20 rounded-[12px] px-1", x.sky !== "sun" && x.sky !== "storm" && "bg-[#8aa7b5]", x.sky === "storm" && "bg-[#2c3448]")}><Icon sky={x.sky} className="block w-full" /></span><span className="font-display text-xl font-extrabold tabular-nums sm:text-2xl">{x.late}%</span><span className="text-base max-sm:hidden">late</span></button>)}
        </div>
      </div>
    </section>
  );
};

export default WeatherReport;
