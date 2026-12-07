/* Sample threads and canned replies. Wire `reply()` to your model API (stream the text). */

export const assistant = { name: "Sticky", initials: "S" };

export const threads = [
  { id: "t1", title: "Holo cat pack plan", when: "Today" },
  { id: "t2", title: "Caption ideas for the café", when: "Today" },
  { id: "t3", title: "Holo vs matte for laptops", when: "Yesterday" },
  { id: "t4", title: "Pricing for bulk orders", when: "Last week" },
];

export const suggestions = ["Plan a holo cat pack", "Write a caption for a café sticker", "Which finish is best for water bottles?", "Price 200 stickers for a market stall"];

const answers: Record<string, { thinking: string; tool?: { name: string; input: unknown; output: unknown }; text: string }> = {
  default: {
    thinking: "Looked at the request, checked common sticker sizes and which shapes cut cleanly.",
    text: "Here's a quick plan: start with 6 designs at 7 cm, keep outlines chunky so the white edge stays clean, and print a small test run of 20 before the full batch. Want me to draft the captions too?",
  },
  price: {
    thinking: "Need a unit price for 200 stickers, then add finish and shipping.",
    tool: { name: "price_quote", input: { quantity: 200, finish: "vinyl", size_cm: 7 }, output: { unit: 0.42, total: 84, ships_in_days: 3 } },
    text: "For 200 vinyl stickers at 7 cm, it comes to about $84 — that's $0.42 each — and they ship in 3 days. Holo would add about $0.10 per sticker.",
  },
};

export function reply(prompt: string) {
  return /price|cost|\$|bulk|200/i.test(prompt) ? answers.price! : answers.default!;
}
