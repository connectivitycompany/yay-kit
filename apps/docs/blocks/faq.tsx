"use client";

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger, Badge } from "@yaykit/ui";

const faqs = [
  { q: "What files can I upload?", a: "PNG, JPG, SVG or PDF. A clear phone photo of a drawing works too." },
  { q: "How long do the stickers last?", a: "About 3 years outdoors, and they survive the dishwasher on a water bottle." },
  { q: "Is there a minimum order?", a: "No. The price per sticker drops from 50 up." },
  { q: "Do you ship worldwide?", a: "Yes, to 60+ countries, with tracking on every order." },
];

export default function FaqBlock() {
  return (
    <section aria-labelledby="faq-title" className="grid w-full gap-10 md:grid-cols-[1fr_1.4fr]">
      <div className="flex flex-col items-start gap-3">
        <Badge variant="sunny" tilt="left">FAQ</Badge>
        <h2 id="faq-title" className="m-0 font-display text-4xl font-extrabold leading-[0.95] tracking-[-0.04em]">Questions, answered</h2>
        <p className="m-0 text-fg-muted">Still curious? <a href="mailto:hello@example.com" className="font-semibold underline decoration-primary decoration-2 underline-offset-2">Write to us</a>.</p>
      </div>
      <Accordion type="single" collapsible defaultValue="q0">
        {faqs.map((f, i) => (
          <AccordionItem key={f.q} value={`q${i}`}>
            <AccordionTrigger>{f.q}</AccordionTrigger>
            <AccordionContent>{f.a}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  );
}
