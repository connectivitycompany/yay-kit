import type { Metadata } from "next";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger, Badge, Button, DeviceFrame, Reveal, RevealGroup } from "@yaykit/ui";

/* Mobile app landing. Swap the screens for your app's screenshots. */
const app = { name: "Peely", line: "Design stickers on your phone. Get them in the post." };

export const metadata: Metadata = { title: { absolute: `${app.name} — ${app.line}` }, description: "A mobile app landing page built with YaYKit." };

const screen = (bg: string, fg: string, title: string, sub: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 390 845"><rect width="390" height="845" fill="${bg}"/><rect x="30" y="90" width="330" height="330" rx="60" fill="#fff"/><text x="195" y="270" font-size="140" text-anchor="middle" dominant-baseline="middle">${title}</text><text x="195" y="520" font-family="system-ui" font-size="36" font-weight="800" fill="${fg}" text-anchor="middle">${sub}</text><rect x="45" y="700" width="300" height="70" rx="35" fill="${fg}"/></svg>`)}`;

const features = [
  { title: "Draw with your finger", body: "Or snap a photo of a doodle. We clean it up." },
  { title: "See it as a sticker", body: "A live preview with the white edge and your finish." },
  { title: "Order in two taps", body: "Apple Pay or Google Pay. Ships in three days." },
];

const Store = ({ label, sub }: { label: string; sub: string }) => (
  <a href="#" className="inline-flex items-center gap-2 rounded-[14px] border-[3px] border-edge bg-ink px-4 py-2 text-[#fff] shadow-sticker">
    <span aria-hidden="true" className="text-2xl">{label === "App Store" ? "📱" : "▶"}</span>
    <span className="flex flex-col leading-tight"><span className="text-[10px] uppercase">{sub}</span><span className="font-display font-extrabold">{label}</span></span>
  </a>
);

export default function AppLanding() {
  return (
    <div className="min-h-dvh bg-canvas text-fg">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 sm:px-8">
        <span className="font-display text-xl font-extrabold">{app.name}</span>
        <Button size="sm" asChild><a href="#get">Get the app</a></Button>
      </header>
      <main>
        <section className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-12 sm:px-8 md:grid-cols-[1.1fr_1fr]">
          <div className="flex flex-col items-start gap-5">
            <Badge variant="sunny" tilt="left">New · iOS & Android</Badge>
            <h1 className="m-0 font-display text-[clamp(2.75rem,7vw,5rem)] font-extrabold leading-[0.9] tracking-[-0.05em]">{app.line}</h1>
            <div id="get" className="flex flex-wrap gap-3">
              <Store label="App Store" sub="Download on the" />
              <Store label="Google Play" sub="Get it on" />
            </div>
            <p className="m-0 text-sm text-fg-muted">★ 4.9 from 3,200 ratings</p>
          </div>
          <div className="relative flex justify-center">
            <DeviceFrame device="phone" className="w-56 -rotate-6">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={screen("#ffc531", "#1d1a2b", "🐱", "Your design")} alt="Peely's design screen with a cat drawing" />
            </DeviceFrame>
            <DeviceFrame device="phone" className="absolute right-0 top-10 hidden w-48 rotate-6 lg:block">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={screen("#3fc1a0", "#1d1a2b", "📦", "On its way!")} alt="Order tracking screen" />
            </DeviceFrame>
          </div>
        </section>

        <section aria-labelledby="how" className="bg-sunken py-16">
          <div className="mx-auto flex max-w-6xl flex-col gap-10 px-5 sm:px-8">
            <h2 id="how" className="m-0 text-center font-display text-4xl font-extrabold tracking-[-0.04em]">How it works</h2>
            <RevealGroup effect="rise" stagger={120} className="grid gap-10 md:grid-cols-3">
              {features.map((f, i) => (
                <div key={f.title} className="flex flex-col items-center gap-4 text-center">
                  <DeviceFrame device="phone" className="w-44">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={screen(["#d7381b", "#5aa9ff", "#e2569c"][i]!, "#fff", ["✏️", "✨", "🛒"][i]!, f.title.split(" ").slice(0, 2).join(" "))} alt="" />
                  </DeviceFrame>
                  <h3 className="m-0 font-display text-xl font-extrabold">{f.title}</h3>
                  <p className="m-0 max-w-[28ch] text-fg-muted">{f.body}</p>
                </div>
              ))}
            </RevealGroup>
          </div>
        </section>

        <section className="mx-auto max-w-3xl px-5 py-16 sm:px-8">
          <Reveal effect="peel"><h2 className="m-0 mb-6 font-display text-3xl font-extrabold tracking-[-0.03em]">Questions</h2></Reveal>
          <Accordion type="single" collapsible>
            {[["Is it free?", "Designing is free. You pay for the stickers you order."], ["What phones does it work on?", "iOS 16+ and Android 10+."], ["Can I use my own photos?", "Yes — any photo or drawing."]].map(([q, a], i) => (
              <AccordionItem key={q} value={`q${i}`}>
                <AccordionTrigger>{q}</AccordionTrigger>
                <AccordionContent>{a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </section>
      </main>
      <footer className="border-t-2 border-dashed border-line px-5 py-8 pb-20 text-center text-sm text-fg-muted">© 2026 {app.name}</footer>
    </div>
  );
}
