/** Pages as a tree of blocks. Swap for your database. */
import type { Block, Comment } from "@yaykit/ui";

export const KEY = "pages-workspace";

export interface Page {
  id: string;
  parent: string | null;
  icon: string;
  title: string;
  blocks: Block[];
  edited: string; // ISO
  comments: Comment[];
}

const b = (id: string, type: Block["type"], text = "", checked?: boolean): Block => ({ id, type, text, checked });
const gor = { name: "Gor M.", initials: "GM", tone: "tomato" as const };
const sam = { name: "Sam Lee", initials: "SL", tone: "sky" as const };

export const seed = (): Page[] => {
  const now = Date.now();
  const t = (h: number) => new Date(now - h * 3_600_000).toISOString();
  return [
    {
      id: "home", parent: null, icon: "🍋", title: "Lemon Studio", edited: t(2), comments: [],
      blocks: [
        b("h1", "p", "Welcome to the team wiki. Everything we know, in one place."),
        b("h2", "callout", "New here? Start with “How we work” and say hi in #general."),
        b("h3", "h2", "Quick links"),
        b("h4", "bullet", "Launch plan — what ships on Friday"),
        b("h5", "bullet", "Brand guide — colours, fonts and the mascot"),
        b("h6", "bullet", "Meeting notes"),
      ],
    },
    {
      id: "launch", parent: "home", icon: "🚀", title: "Launch plan", edited: t(1),
      comments: [{ id: "c1", author: sam, at: new Date(now - 40 * 60_000), text: "Can we move the email to Thursday evening?", likes: 1, replies: [{ id: "c2", author: gor, at: new Date(now - 20 * 60_000), text: "Yes — updated the checklist." }] }],
      blocks: [
        b("l1", "p", "We launch the new website and the winter holo pack on Friday at 10:00."),
        b("l2", "h2", "Checklist"),
        b("l3", "todo", "Final homepage copy", true),
        b("l4", "todo", "Pricing page live", true),
        b("l5", "todo", "Accessibility pass", false),
        b("l6", "todo", "Announcement email scheduled", false),
        b("l7", "divider"),
        b("l8", "h2", "On the day"),
        b("l9", "number", "09:30 — last check on staging"),
        b("l10", "number", "10:00 — flip the switch"),
        b("l11", "number", "10:15 — post in #general and on social"),
        b("l12", "quote", "Ship small, ship often. — the studio wall"),
      ],
    },
    {
      id: "brand", parent: "home", icon: "🎨", title: "Brand guide", edited: t(30), comments: [],
      blocks: [
        b("g1", "p", "Calm and friendly. Sage background, olive buttons, burgundy for highlights."),
        b("g2", "h2", "Fonts"),
        b("g3", "bullet", "Outfit for headings"),
        b("g4", "bullet", "IBM Plex Sans for everything else"),
        b("g5", "h2", "Colours"),
        b("g6", "code", "--olive: #4d6b00;\n--burgundy: #7b2d3b;\n--sage: #f4f5f2;"),
      ],
    },
    {
      id: "meetings", parent: "home", icon: "🗓️", title: "Meeting notes", edited: t(50), comments: [],
      blocks: [b("m1", "p", "One page per meeting. Use the template below.")],
    },
    {
      id: "retro", parent: "meetings", icon: "🔁", title: "Retro — November", edited: t(72), comments: [],
      blocks: [
        b("r1", "h2", "What went well"),
        b("r2", "bullet", "1,000 orders in a week"),
        b("r3", "h2", "What to change"),
        b("r4", "bullet", "Fewer last-minute print changes"),
        b("r5", "todo", "Lock print files 3 days before", false),
      ],
    },
  ];
};
