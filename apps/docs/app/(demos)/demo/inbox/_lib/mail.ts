/** Mail, folders and labels. Swap for your mail API. */
export interface Person { name: string; email: string; initials: string; tone: "tomato" | "sky" | "berry" | "mint" | "sunny" }
export interface Mail { from: Person; to: string; at: Date; body: string }
export interface Thread {
  id: string;
  subject: string;
  folder: "inbox" | "sent" | "drafts" | "archive";
  labels: string[];
  unread: boolean;
  starred: boolean;
  snoozedUntil?: string;
  messages: Mail[];
  /** What the AI summary says (scripted for the demo). */
  summary: string;
}

export const me: Person = { name: "Ani Martirosyan", email: "ani@lemon.studio", initials: "AM", tone: "tomato" };
const sam: Person = { name: "Sam Lee", email: "sam@lemon.studio", initials: "SL", tone: "sky" };
const mia: Person = { name: "Mia Chen", email: "mia@printhouse.am", initials: "MC", tone: "berry" };
const bank: Person = { name: "Lemon Bank", email: "no-reply@lemonbank.am", initials: "LB", tone: "mint" };
const nare: Person = { name: "Nare Sargsyan", email: "nare@studio.am", initials: "NS", tone: "sunny" };
const cafe: Person = { name: "Café Lavash", email: "orders@cafelavash.am", initials: "CL", tone: "sunny" };

export const labels = [
  { id: "clients", name: "Clients", color: "bg-primary" },
  { id: "print", name: "Print", color: "bg-accent" },
  { id: "money", name: "Money", color: "bg-success" },
];

const ago = (h: number) => new Date(Date.now() - h * 3_600_000);

export const seed: Thread[] = [
  {
    id: "t1", subject: "Proof for the winter holo pack", folder: "inbox", labels: ["print"], unread: true, starred: true,
    summary: "Mia sent the final proof for 12 holo stickers. She needs your OK by Thursday noon to print 500 of each; the fox has a small colour shift she wants you to check.",
    messages: [
      { from: mia, to: me.email, at: ago(26), body: "Hi Ani,\n\nAttached is the first proof for the winter holo pack. Twelve designs, 500 of each.\n\nMia" },
      { from: me, to: mia.email, at: ago(24), body: "Looks lovely! Can the fox be a touch warmer?" },
      { from: mia, to: me.email, at: ago(2), body: "Done — new proof attached. The fox is warmer now; the holo layer shifts the orange slightly, so check it on your screen.\n\nIf you're happy, reply OK by Thursday noon and we'll print on Friday.\n\nThanks!\nMia" },
    ],
  },
  {
    id: "t2", subject: "Re: 300 menu stickers for the café", folder: "inbox", labels: ["clients"], unread: true, starred: false,
    summary: "Café Lavash wants 300 round menu stickers (5 cm) delivered before the 12th and asks for a quote including delivery.",
    messages: [
      { from: cafe, to: me.email, at: ago(5), body: "Hello!\n\nWe'd like 300 round stickers, 5 cm, with our new menu QR code. Could you send a quote with delivery? We need them before the 12th.\n\nThank you,\nCafé Lavash" },
    ],
  },
  {
    id: "t3", subject: "Your November statement is ready", folder: "inbox", labels: ["money"], unread: false, starred: false,
    summary: "Your Lemon Bank statement for November is available in online banking. No action needed.",
    messages: [{ from: bank, to: me.email, at: ago(30), body: "Your November statement is ready to view in online banking.\n\nThis is an automatic message." }],
  },
  {
    id: "t4", subject: "Weekend studio plans 🎨", folder: "inbox", labels: [], unread: false, starred: false,
    summary: "Nare suggests a sketching session on Saturday at 11 at the studio and asks if you can bring the light table.",
    messages: [
      { from: nare, to: me.email, at: ago(50), body: "Sketch session Saturday at 11? Bring the light table if you can 🙂" },
      { from: sam, to: me.email, at: ago(48), body: "I'm in! I'll bring coffee." },
    ],
  },
  {
    id: "t5", subject: "Pricing page copy", folder: "sent", labels: ["clients"], unread: false, starred: false,
    summary: "You sent Sam the new pricing page copy for review.",
    messages: [{ from: me, to: sam.email, at: ago(70), body: "Hi Sam, here's the copy for the pricing page. Shorter and friendlier. Let me know!" }],
  },
  {
    id: "t6", subject: "Invoice INV-0042 paid", folder: "archive", labels: ["money", "clients"], unread: false, starred: false,
    summary: "Café Lavash paid invoice INV-0042 ($244).",
    messages: [{ from: bank, to: me.email, at: ago(200), body: "Payment received: $244 from Café Lavash for INV-0042." }],
  },
];
