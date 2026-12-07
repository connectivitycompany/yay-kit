"use client";

import { Badge, Card } from "@yaykit/ui";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

const features = [
  { icon: icon("M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z"), tone: "bg-accent text-on-accent", title: "Holo, matte or vinyl", body: "Three finishes, all waterproof." },
  { icon: icon("M4 4h16v16H4zM4 9h16M9 20V9"), tone: "bg-primary text-on-primary", title: "Any shape you draw", body: "We trace your art and cut it with a white edge." },
  { icon: icon("M3 12h4l3 8 4-16 3 8h4"), tone: "bg-success text-on-success", title: "Ships in 3 days", body: "Printed in small batches, tracked to your door." },
  { icon: icon("M12 21s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.5-7 10-7 10z"), tone: "bg-berry text-[#fff]", title: "Reprints on us", body: "Not happy? We print it again, free." },
  { icon: icon("M4 7h16M4 12h16M4 17h10"), tone: "bg-sky text-ink", title: "Bulk without fuss", body: "The price per sticker drops as you go." },
  { icon: icon("M5 12l4 4L19 6"), tone: "bg-surface text-fg", title: "Proof before print", body: "Approve a digital proof before anything is cut." },
];

export default function FeaturesBlock() {
  return (
    <section aria-labelledby="features-title" className="flex w-full flex-col gap-10">
      <div className="mx-auto flex max-w-2xl flex-col items-center gap-3 text-center">
        <Badge variant="sunny" tilt="left">Why us</Badge>
        <h2 id="features-title" className="m-0 font-display text-4xl font-extrabold tracking-[-0.04em]">Everything a sticker should be</h2>
      </div>
      <ul className="m-0 grid list-none gap-5 p-0 sm:grid-cols-2 lg:grid-cols-3">
        {features.map((f, i) => (
          <li key={f.title}>
            <Card className="h-full gap-3" tilt={i === 1 ? "right" : "none"}>
              <span className={`grid size-11 -rotate-6 place-items-center rounded-[12px] border-[3px] border-edge shadow-sticker [&_svg]:size-5 ${f.tone}`}>{f.icon}</span>
              <h3 className="m-0 font-display text-lg font-extrabold">{f.title}</h3>
              <p className="m-0 text-sm leading-relaxed text-fg-muted">{f.body}</p>
            </Card>
          </li>
        ))}
      </ul>
    </section>
  );
}
