/**
 * Pretend AI. Each action is a few honest text rules, so the demo works
 * offline. Swap rewrite() for a call to your model — keep the same shape.
 */
export type Action = "shorter" | "clearer" | "friendlier" | "formal" | "fix" | "expand";

export const actions: { id: Action; label: string; hint: string }[] = [
  { id: "fix", label: "Fix spelling", hint: "Typos and grammar only" },
  { id: "shorter", label: "Shorter", hint: "Cut filler words" },
  { id: "clearer", label: "Clearer", hint: "Plain words, shorter sentences" },
  { id: "friendlier", label: "Friendlier", hint: "Warmer tone" },
  { id: "formal", label: "More formal", hint: "No contractions" },
  { id: "expand", label: "Say more", hint: "Add a helpful detail" },
];

const typos: [RegExp, string][] = [
  [/\brecieve\b/gi, "receive"], [/\bteh\b/gi, "the"], [/\bdefinately\b/gi, "definitely"], [/\bseperate\b/gi, "separate"],
  [/\balot\b/gi, "a lot"], [/\boccured\b/gi, "occurred"], [/\buntill\b/gi, "until"], [/\bweekens\b/gi, "weekends"], [/  +/g, " "],
];
const filler = /\b(very|really|just|actually|basically|quite|truly|definitely)\s+/gi;
const wordy: [RegExp, string][] = [
  [/\bin order to\b/gi, "to"], [/\bat this point in time\b/gi, "now"], [/\bdue to the fact that\b/gi, "because"],
  [/\bwe would like to (let you know|inform you) that\b/gi, "heads up:"], [/\bplease be advised that\s*/gi, ""], [/\bin the event that\b/gi, "if"],
  [/\ba large number of\b/gi, "many"], [/\bfor the purpose of\b/gi, "to"], [/\bmake changes to\b/gi, "change"],
];
const plain: [RegExp, string][] = [
  [/\butili[sz]e\b/gi, "use"], [/\bcommence\b/gi, "start"], [/\bendeavou?r\b/gi, "try"], [/\bapproximately\b/gi, "about"], [/\bassistance\b/gi, "help"],
  [/\bpurchase\b/gi, "buy"], [/\bsubsequently\b/gi, "then"], [/\bfacilitate\b/gi, "help"],
];
const contractions: [RegExp, string][] = [
  [/\bcan't\b/gi, "cannot"], [/\bdon't\b/gi, "do not"], [/\bwon't\b/gi, "will not"], [/\bwe're\b/gi, "we are"], [/\bit's\b/gi, "it is"], [/\byou're\b/gi, "you are"], [/\bwe'll\b/gi, "we will"], [/\bthat's\b/gi, "that is"],
];

const apply = (s: string, rules: [RegExp, string][]) => rules.reduce((t, [re, to]) => t.replace(re, to), s);
const cap = (s: string) => s.replace(/(^|[.!?]\s+)([a-z])/g, (_, a: string, b: string) => a + b.toUpperCase());

export const rewrite = (text: string, action: Action, attempt = 0): string => {
  let t = apply(text, typos);
  if (action === "fix") return cap(t.replace(/\s+([,.!?])/g, "$1"));
  if (action === "shorter") {
    t = apply(t, wordy).replace(filler, "").replace(/\s*\([^)]*\)/g, "");
    if (attempt % 2 === 1) t = t.split(/(?<=[.!?])\s+/).slice(0, Math.max(1, Math.ceil(t.split(/(?<=[.!?])\s+/).length * 0.6))).join(" ");
    return cap(t.trim());
  }
  if (action === "clearer") {
    t = apply(apply(t, wordy), plain).replace(filler, "");
    t = t.replace(/,\s+(and|but|so|which)\s+/gi, (_, w: string) => (w.toLowerCase() === "which" ? ". This " : `. ${w[0]!.toUpperCase()}${w.slice(1)} `));
    return cap(t.trim());
  }
  if (action === "friendlier") {
    t = t.replace(/^Dear (customers?|guests?|all),?/i, attempt % 2 ? "Hello friends!" : "Hi everyone!").replace(/\bWe regret to inform you that\b/gi, "Sorry to say,").replace(/\bThank you for your understanding\.?/gi, "Thanks so much for bearing with us!").replace(/\bplease note that\s*/gi, "");
    t = apply(t, wordy).replace(/\bwe are\b/gi, "we're").replace(/\bdo not\b/gi, "don't").replace(/\bit is\b/gi, "it's");
    if (!/[!🙂☕]/.test(t)) t = t.replace(/\.$/, attempt % 2 ? "! ☕" : "! 🙂");
    return cap(t.trim());
  }
  if (action === "formal") {
    t = apply(t, contractions).replace(/^(Hi|Hey|Hello) (everyone|all|friends)!?/i, "Dear guests,").replace(/!+/g, ".").replace(/\s*[🙂☕😊]/gu, "").replace(/\bthanks\b/gi, "thank you").replace(/\bheads up:/gi, "please note that");
    return cap(t.trim());
  }
  // expand
  const extras = [
    " If you're not sure, just ask us at the counter — we're happy to help.",
    " You can always check the latest times on our website or Instagram.",
    " Regulars with a loyalty card still get their tenth coffee free.",
  ];
  return cap(t.trim()) + extras[attempt % extras.length];
};

export const seedDoc = `Dear guests,

We would like to let you know that from Monday our opening hours will change. We will open at 8:00 and close at 18:00 on weekdays, and on weekens we will be open from 9:00 untill 16:00 (the kitchen closes one hour earlier).

Due to the fact that alot of you asked for it, we are also really excited to commence a new breakfast menu, which will have vegan options and a seperate gluten-free toaster.

Please be advised that card payments under €2 can't be accepted at this point in time. Thank you for your understanding.`;

export const continuations = [
  "To celebrate, the first 50 guests on Monday get a free cinnamon bun with any coffee. Bring a friend — the offer is per person, not per table.",
  "We're also looking for a part-time barista for weekend mornings. If that sounds like you, leave your name with any of us.",
];
