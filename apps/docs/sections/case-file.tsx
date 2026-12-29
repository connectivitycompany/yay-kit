"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@yaykit/ui";

/* One customer's story in a paper folder: what was wrong, what changed, what it's worth. */
const file = { number: "Case 114", name: "Harbour Bikes, Aarhus" };
const parts = [
  { id: "before", tab: "Before", head: "Forty bikes and one notebook", body: "Repairs lived in a notebook by the till. When the notebook went to lunch, so did the business. Customers rang to ask, and nobody could say.", facts: [["9", "calls a day asking “is it ready?”"], ["6 days", "to finish a repair"]] },
  { id: "change", tab: "What changed", head: "A tag on every handlebar", body: "Each bike gets a tag with a code. Scan it and the owner gets a text: in the stand, waiting for a part, ready. It took one Saturday to set up.", facts: [["1", "Saturday to set up"], ["3", "people trained, over coffee"]] },
  { id: "now", tab: "Now", head: "The phone is mostly quiet", body: "The notebook is in a frame on the wall. They take in more bikes than before with the same three people, and they close at five.", facts: [["2 days", "to finish a repair"], ["+38%", "more bikes through the door"]] },
];

const CaseFile = () => (
  <section className="overflow-hidden bg-canvas px-4 py-20 text-fg sm:px-12 lg:py-28">
    <Tabs defaultValue="before" className="mx-auto max-w-5xl gap-0">
      <h2 className="m-0 mb-8 font-display text-[clamp(2.25rem,5vw,3.75rem)] font-extrabold leading-[0.98] tracking-[-0.045em]">“Is my bike ready yet?”</h2>
      <TabsList aria-label={file.name} className="h-auto w-full items-end justify-start gap-1 rounded-none border-0 bg-transparent p-0 px-3 shadow-none sm:px-8">
        {parts.map((p) => (
          <TabsTrigger key={p.id} value={p.id} className="h-auto translate-y-0! rounded-b-none rounded-t-[16px] border-0 bg-accent/45 px-3.5 py-3 text-sm font-bold text-fg shadow-none data-[state=active]:rotate-0 data-[state=active]:shadow-none data-[state=active]:bg-accent data-[state=active]:text-on-accent sm:px-6 sm:text-lg">{p.tab}</TabsTrigger>
        ))}
      </TabsList>
      <div className="rounded-[22px] bg-accent p-3 shadow-sticker-lift sm:p-6">
        {parts.map((p) => (
          <TabsContent key={p.id} value={p.id} className="mt-0 rounded-[12px] border-0 bg-surface p-6 text-fg shadow-none sm:p-12">
            <p className="m-0 mb-5 flex flex-wrap justify-between gap-x-6 border-b-2 border-dashed border-line pb-3 font-mono text-sm"><span>{file.number}</span><span>{file.name}</span></p>
            <div className="grid gap-10 md:grid-cols-[1.4fr_1fr]">
              <div className="flex flex-col gap-4">
                <h3 className="m-0 font-display text-3xl font-extrabold leading-tight tracking-[-0.03em] text-balance">{p.head}</h3>
                <p className="m-0 text-lg leading-relaxed text-fg-muted">{p.body}</p>
              </div>
              <dl className="m-0 flex flex-col gap-6">
                {p.facts.map(([n, what]) => <div key={what} className="flex flex-col-reverse"><dt className="text-fg-muted">{what}</dt><dd className="m-0 font-display text-5xl font-extrabold tracking-[-0.05em] text-primary">{n}</dd></div>)}
              </dl>
            </div>
          </TabsContent>
        ))}
      </div>
    </Tabs>
  </section>
);

export default CaseFile;
