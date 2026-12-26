/**
 * Scripted agent runs, so the demo behaves the same every time.
 * In your app, replace runFor() with calls to your model: stream its text,
 * turn tool calls into `tool` events and ask for approval before risky ones.
 */

export type RunEvent =
  | { at: number; kind: "plan"; steps: string[] }
  | { at: number; kind: "step"; index: number; status: "running" | "done" | "error"; note?: string }
  | { at: number; kind: "tool"; id: string; name: string; input: unknown; output?: unknown; status: "running" | "done" }
  | { at: number; kind: "file"; name: string; body: string }
  | { at: number; kind: "approval"; action: string; description: string; details: string; risk: "low" | "medium" | "high"; step: number }
  | { at: number; kind: "say"; text: string };

export interface Run {
  title: string;
  thinking: string;
  events: RunEvent[];
  /** What happens after an approval answer. */
  afterApproval?: { approved: RunEvent[]; denied: RunEvent[] };
}

const offsite: Run = {
  title: "Plan a team offsite in Tbilisi for 6 people",
  thinking: "Six people, so a small venue. Check when everyone is free first, then venues near the old town, then a simple two-day agenda. Sending invites changes people's calendars — ask before doing that.",
  events: [
    { at: 300, kind: "plan", steps: ["Check the team's calendars", "Find venues for 6", "Compare prices", "Draft a 2-day agenda", "Send calendar invites"] },
    { at: 600, kind: "step", index: 0, status: "running" },
    { at: 700, kind: "tool", id: "c1", name: "calendar.free_busy", input: { people: 6, month: "March" }, status: "running" },
    { at: 1900, kind: "tool", id: "c1", name: "calendar.free_busy", input: { people: 6, month: "March" }, output: { bestDates: ["Mar 12–13", "Mar 19–20"], conflicts: 1 }, status: "done" },
    { at: 2000, kind: "step", index: 0, status: "done", note: "Mar 12–13 works for everyone" },
    { at: 2100, kind: "step", index: 1, status: "running" },
    { at: 2200, kind: "tool", id: "w1", name: "web.search", input: { query: "meeting room Tbilisi old town 6 people" }, status: "running" },
    { at: 3500, kind: "tool", id: "w1", name: "web.search", input: { query: "meeting room Tbilisi old town 6 people" }, output: ["Fabrika — workshop room, ₾420/day", "Stamba — library room, ₾650/day", "Wine Factory N1 — loft, ₾380/day"], status: "done" },
    { at: 3600, kind: "step", index: 1, status: "done", note: "3 venues found" },
    { at: 3700, kind: "step", index: 2, status: "running" },
    { at: 4600, kind: "step", index: 2, status: "done", note: "Wine Factory N1 is cheapest" },
    { at: 4700, kind: "step", index: 3, status: "running" },
    { at: 4800, kind: "tool", id: "f1", name: "files.write", input: { path: "offsite-plan.md" }, status: "running" },
    {
      at: 5900,
      kind: "file",
      name: "offsite-plan.md",
      body: "## Team offsite — Tbilisi\n\n**When:** Mar 12–13\n**Where:** Wine Factory N1 (loft, ₾380/day)\n**Who:** 6 people\n\n### Day 1\n- 10:00 Coffee and goals\n- 11:00 Retro: what worked this year\n- 14:00 Walk to Narikala\n- 19:00 Dinner\n\n### Day 2\n- 10:00 Plans for next quarter\n- 13:00 Lunch and wrap-up\n\n**Budget:** about ₾2,900 for venue and food.",
    },
    { at: 6000, kind: "tool", id: "f1", name: "files.write", input: { path: "offsite-plan.md" }, output: "Saved (14 lines)", status: "done" },
    { at: 6100, kind: "step", index: 3, status: "done", note: "offsite-plan.md" },
    { at: 6300, kind: "approval", step: 4, action: "Send calendar invites to 6 people", description: "Adds “Team offsite” on Mar 12–13 to everyone's calendar and emails them the plan.", details: "To: amy@, sam@, mia@, leo@, nora@, kenji@\nWhen: Mar 12, 10:00 – Mar 13, 15:00\nAttach: offsite-plan.md", risk: "medium" },
  ],
  afterApproval: {
    approved: [
      { at: 200, kind: "step", index: 4, status: "running" },
      { at: 300, kind: "tool", id: "i1", name: "calendar.create_event", input: { title: "Team offsite", attendees: 6 }, status: "running" },
      { at: 1500, kind: "tool", id: "i1", name: "calendar.create_event", input: { title: "Team offsite", attendees: 6 }, output: { sent: 6 }, status: "done" },
      { at: 1600, kind: "step", index: 4, status: "done", note: "6 invites sent" },
      { at: 1800, kind: "say", text: "All set! The offsite is on Mar 12–13 at Wine Factory N1 — the cheapest of the three rooms at ₾380 a day. Everyone has an invite, and the full plan is in offsite-plan.md. Want me to book dinner for the first night too?" },
    ],
    denied: [
      { at: 200, kind: "step", index: 4, status: "error", note: "Skipped — you said no" },
      { at: 500, kind: "say", text: "No problem — I didn't send anything. The plan is ready in offsite-plan.md, so you can share it yourself or ask me to send the invites later." },
    ],
  },
};

const tickets: Run = {
  title: "Summarise last week's support tickets",
  thinking: "Read the tickets from the last 7 days, group them by topic, count each group and pull out anything urgent.",
  events: [
    { at: 300, kind: "plan", steps: ["Read last week's tickets", "Group them by topic", "Write a short summary"] },
    { at: 500, kind: "step", index: 0, status: "running" },
    { at: 600, kind: "tool", id: "t1", name: "helpdesk.search", input: { since: "7 days ago" }, status: "running" },
    { at: 1800, kind: "tool", id: "t1", name: "helpdesk.search", input: { since: "7 days ago" }, output: { tickets: 48 }, status: "done" },
    { at: 1900, kind: "step", index: 0, status: "done", note: "48 tickets" },
    { at: 2000, kind: "step", index: 1, status: "running" },
    { at: 3200, kind: "step", index: 1, status: "done", note: "5 topics" },
    { at: 3300, kind: "step", index: 2, status: "running" },
    { at: 4300, kind: "file", name: "support-summary.md", body: "## Support — last 7 days\n\n48 tickets, median first reply 2h 10m.\n\n| Topic | Tickets |\n|---|---|\n| Delivery delays | 17 |\n| Payment failed | 11 |\n| Sticker peeling | 8 |\n| Wrong size | 7 |\n| Other | 5 |\n\n**Urgent:** payment failures rose after Tuesday's checkout update." },
    { at: 4400, kind: "step", index: 2, status: "done", note: "support-summary.md" },
    { at: 4600, kind: "say", text: "Last week you had 48 tickets. The biggest topic was delivery delays (17), then failed payments (11) — and those jumped after Tuesday's checkout update, so that's worth a look today. The full breakdown is in support-summary.md." },
  ],
};

export const suggestions = [offsite.title, tickets.title, "Write a friendly launch email for Friday"];

export const runFor = (prompt: string): Run => {
  if (prompt === offsite.title) return offsite;
  if (prompt === tickets.title) return tickets;
  return {
    title: prompt,
    thinking: "Work out what's being asked, gather what I need, then write it up.",
    events: [
      { at: 300, kind: "plan", steps: ["Understand the request", "Gather details", "Write it up"] },
      { at: 500, kind: "step", index: 0, status: "running" },
      { at: 1400, kind: "step", index: 0, status: "done" },
      { at: 1500, kind: "step", index: 1, status: "running" },
      { at: 1600, kind: "tool", id: "g1", name: "docs.search", input: { query: prompt.slice(0, 60) }, status: "running" },
      { at: 2700, kind: "tool", id: "g1", name: "docs.search", input: { query: prompt.slice(0, 60) }, output: ["brand-voice.md", "launch-checklist.md"], status: "done" },
      { at: 2800, kind: "step", index: 1, status: "done", note: "2 docs" },
      { at: 2900, kind: "step", index: 2, status: "running" },
      { at: 3900, kind: "file", name: "draft.md", body: `## Draft\n\n${prompt}\n\nHi everyone,\n\nWe've been working on something new and it's ready on Friday. Here's what it means for you, in three short points…\n\n— The team` },
      { at: 4000, kind: "step", index: 2, status: "done", note: "draft.md" },
      { at: 4200, kind: "say", text: "Here's a first draft in draft.md, written in your brand voice. Tell me what to change — shorter, warmer, or with a clear call to action?" },
    ],
  };
};
