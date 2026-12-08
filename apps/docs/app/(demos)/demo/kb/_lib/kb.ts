/**
 * The help centre the assistant answers from. In a real app this is your
 * search index (RAG); find() is where you'd call it. Answers only use what's
 * here — and say so when the answer isn't in the sources.
 */
export interface Doc { id: string; title: string; icon: string; updated: string; sections: { heading: string; text: string }[] }

export const docs: Doc[] = [
  {
    id: "refunds", title: "Refund policy", icon: "↩", updated: "2 Nov 2026",
    sections: [
      { heading: "Page 1 · Who can get a refund", text: "You can ask for a refund within 30 days of buying, as long as the stickers are unused. Custom orders made with your own artwork can only be refunded if they arrive damaged or printed wrong." },
      { heading: "Page 2 · How long it takes", text: "Once we approve a refund, the money goes back to the card you paid with. Refunds take 5 working days to show up; some banks take a little longer. We'll email you when it's sent." },
    ],
  },
  {
    id: "shipping", title: "Shipping & delivery", icon: "📦", updated: "18 Oct 2026",
    sections: [
      { heading: "Rates", text: "Shipping in Armenia is free over €30, otherwise €3. EU orders cost €6 and arrive in 5 to 8 working days. We ship to the UK and US for €9." },
      { heading: "Tracking", text: "Every order gets a tracking link by email as soon as it leaves the studio, usually within 2 working days of ordering." },
    ],
  },
  {
    id: "custom", title: "Custom sticker guide", icon: "🎨", updated: "9 Sep 2026",
    sections: [
      { heading: "Files", text: "Send artwork as SVG or PDF if you can. PNG works too, at 300 dpi or more. Leave 3 mm of bleed around the cut line." },
      { heading: "Proofs", text: "We send a digital proof within 1 working day. Nothing is printed until you approve the proof, and you can ask for two rounds of changes for free." },
    ],
  },
  {
    id: "wholesale", title: "Wholesale terms", icon: "🏷", updated: "1 Aug 2026",
    sections: [
      { heading: "Minimums", text: "Wholesale starts at 100 stickers per design, mixed designs allowed from 300 in total. Shops get 40% off the shop price." },
      { heading: "Payment", text: "First orders are paid up front. After that, approved shops can pay by invoice within 14 days." },
    ],
  },
];

export interface Cite { doc: string; section: number; quote: string }
export interface Answer { parts: (string | number)[]; cites: Cite[] }

const kb: { keys: RegExp; answer: Answer }[] = [
  {
    keys: /refund|money back|return/i,
    answer: {
      parts: ["Yes — you can get a refund within 30 days if the stickers are unused. ", 1, " Custom orders with your own artwork are only refunded if they arrive damaged or misprinted. ", 1, "\n\nThe money goes back to the card you paid with and takes about 5 working days to show up. ", 2],
      cites: [{ doc: "refunds", section: 0, quote: "within 30 days of buying, as long as the stickers are unused" }, { doc: "refunds", section: 1, quote: "Refunds take 5 working days to show up" }],
    },
  },
  {
    keys: /ship|deliver|post|arrive|track/i,
    answer: {
      parts: ["Shipping in Armenia is free over €30 (otherwise €3). EU orders cost €6 and take 5–8 working days. ", 1, "\n\nYou'll get a tracking link by email when your order leaves the studio, usually within 2 working days. ", 2],
      cites: [{ doc: "shipping", section: 0, quote: "EU orders cost €6 and arrive in 5 to 8 working days" }, { doc: "shipping", section: 1, quote: "usually within 2 working days of ordering" }],
    },
  },
  {
    keys: /file|artwork|format|svg|png|pdf|proof|bleed/i,
    answer: {
      parts: ["Send SVG or PDF if you can — PNG at 300 dpi or more also works. Leave 3 mm of bleed. ", 1, "\n\nWe'll send a proof within 1 working day and print nothing until you approve it. Two rounds of changes are free. ", 2],
      cites: [{ doc: "custom", section: 0, quote: "Leave 3 mm of bleed around the cut line" }, { doc: "custom", section: 1, quote: "Nothing is printed until you approve the proof" }],
    },
  },
  {
    keys: /wholesale|shop|bulk|invoice|minimum/i,
    answer: {
      parts: ["Wholesale starts at 100 stickers per design (or 300 mixed), with 40% off. ", 1, " Your first order is paid up front; after that, approved shops can pay by invoice within 14 days. ", 2],
      cites: [{ doc: "wholesale", section: 0, quote: "Shops get 40% off the shop price" }, { doc: "wholesale", section: 1, quote: "pay by invoice within 14 days" }],
    },
  },
];

export const find = (q: string, enabled: string[]): { answer: Answer | null; blockedBy?: string } => {
  const hit = kb.find((k) => k.keys.test(q));
  if (!hit) return { answer: null };
  const off = hit.answer.cites.find((c) => !enabled.includes(c.doc));
  if (off) return { answer: null, blockedBy: docs.find((d) => d.id === off.doc)!.title };
  return { answer: hit.answer };
};

export const suggestions = ["Can I get a refund?", "How long does shipping to Germany take?", "What file should I send for custom stickers?", "Do you do wholesale?"];
