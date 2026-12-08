"use client";

import { useState } from "react";
import {
  BoardingPass,
  Card,
  ClientOnly,
  CommentThread,
  CookieConsent,
  HabitGrid,
  IngredientList,
  Leaderboard,
  NotificationCenter,
  Poll,
  Skeleton,
  addReply,
  type AppNotification,
  type Comment,
  type Habit,
} from "@yaykit/ui";
import type { ComponentDoc } from "./doc-types";

const gor = { name: "Gor M.", initials: "GM", tone: "tomato" as const };
const sam = { name: "Sam Lee", initials: "SL", tone: "sky" as const };
const nora = { name: "Nora S.", initials: "NS", tone: "mint" as const };

const CommentsDemo = () => {
  const [cs, setCs] = useState<Comment[]>([
    { id: "c1", author: sam, at: new Date(2026, 10, 27, 9), text: "Toast with a face. Obviously.", likes: 14, replies: [{ id: "c2", author: nora, badge: "Mod", at: new Date(2026, 10, 27, 11), text: "Noted! Voting closes Friday." }] },
    { id: "c3", author: gor, at: new Date(2026, 10, 28, 8), text: "Could we do a holo version?", likes: 3 },
  ]);
  return <CommentThread className="w-full" locale="en-US" comments={cs} onReply={(p, t) => setCs((x) => addReply(x, p, { id: `n${x.length}${t.length}`, author: gor, at: new Date(), text: t }))} />;
};

const NotesDemo = () => {
  const [ns, setNs] = useState<AppNotification[]>([
    { id: "1", icon: "💬", title: "Nora replied to you", body: "“Voting closes Friday.”", at: new Date(Date.now() - 3_600_000) },
    { id: "2", icon: "🛍", title: "New order #1042", body: "2 × Holo fox", at: new Date(Date.now() - 5 * 3_600_000) },
    { id: "3", icon: "🏅", title: "You moved up 3 places", at: new Date(Date.now() - 26 * 3_600_000), read: true },
  ]);
  return (
    <ClientOnly fallback={<Skeleton className="size-10 rounded-full" />}>
      <NotificationCenter notifications={ns} onRead={(id) => setNs((x) => x.map((n) => (n.id === id ? { ...n, read: true } : n)))} onReadAll={() => setNs((x) => x.map((n) => ({ ...n, read: true })))} />
    </ClientOnly>
  );
};

const ConsentDemo = () => {
  const [said, setSaid] = useState<string[] | null>(null);
  return said ? (
    <p className="m-0 text-center">Allowed: <strong>{said.join(", ")}</strong>. <button type="button" className="underline underline-offset-4" onClick={() => setSaid(null)}>Show again</button></p>
  ) : (
    <CookieConsent position="inline" className="w-full max-w-xl" policyHref="#cookies" onDecide={setSaid} />
  );
};

const HabitsDemo = () => {
  const end = new Date(2026, 10, 29);
  const [hs, setHs] = useState<Habit[]>([
    { id: "walk", name: "Walk", emoji: "🚶", done: ["2026-11-25", "2026-11-26", "2026-11-27", "2026-11-28"] },
    { id: "read", name: "Read", emoji: "📖", done: ["2026-11-24", "2026-11-28"] },
    { id: "water", name: "Water", emoji: "💧", done: ["2026-11-23", "2026-11-24", "2026-11-25", "2026-11-26", "2026-11-27", "2026-11-28", "2026-11-29"] },
  ]);
  return <HabitGrid className="w-full max-w-lg" locale="en-US" end={end} habits={hs} onToggle={(id, iso, on) => setHs((x) => x.map((h) => (h.id === id ? { ...h, done: on ? [...h.done, iso] : h.done.filter((d) => d !== iso) } : h)))} />;
};

export const wave4Docs: Record<string, ComponentDoc> = {
  "comment-thread": {
    importLine: `import { CommentThread, addReply } from "@yaykit/ui";`,
    sections: [{ id: "thread", title: "A thread", description: "Reply right under a comment (⌘/Ctrl+Enter posts, Esc cancels); hide long replies.", code: `<CommentThread comments={comments} onReply={(parentId, text) => setComments((c) => addReply(c, parentId, newComment))} />`, render: () => <CommentsDemo />, align: "start" }],
    a11y: ["Each comment is a list item named by its author; replies are nested lists.", "Like is a toggle with the count (“Like Sam Lee's comment, 14 likes”).", "Reply and Hide replies say who and how many, and report whether they're open."],
    props: [
      { name: "comments", type: "{ id; author; at; text; likes?; liked?; badge?; replies? }[]", description: "The tree." },
      { name: "onReply", type: "(parentId | null, text) => void", description: "Shows reply boxes. addReply() updates the tree for you." },
      { name: "onLikeChange", type: "(id, liked) => void", description: "Likes." },
      { name: "maxDepth", type: "number", default: "3", description: "Deeper replies stop indenting." },
    ],
  },
  "notification-center": {
    importLine: `import { NotificationCenter } from "@yaykit/ui";`,
    sections: [{ id: "bell", title: "The bell", description: "Open it, read one, mark all as read.", code: `<NotificationCenter notifications={items} onRead={markRead} onReadAll={markAllRead} onOpen={go} />`, render: () => <NotesDemo /> }],
    a11y: ["The bell says the count (“Notifications, 2 unread”).", "All / Unread are tabs; unread items start with “Unread:” for screen readers and have a dot.", "It's a popover: Esc closes and focus goes back to the bell."],
    props: [
      { name: "notifications", type: "{ id; title; body?; at; read?; icon?; href? }[]", description: "Newest first." },
      { name: "onRead / onReadAll", type: "(id) => void / () => void", description: "Mark read." },
      { name: "onOpen", type: "(n) => void", description: "When one is clicked." },
      { name: "empty", type: "ReactNode", default: "\"You're all caught up.\"", description: "Empty message." },
    ],
  },
  poll: {
    importLine: `import { Poll } from "@yaykit/ui";`,
    sections: [{ id: "poll", title: "Vote", code: `<Poll question="Which one should we print?" options={[{ id: "fox", label: "🦊 Sleepy fox", votes: 48 }, …]} onVote={save} meta="closes Friday" />`, render: () => <Poll className="w-full max-w-md" locale="en-US" question="Which one should we print?" meta="closes Friday" options={[{ id: "fox", label: "🦊 Sleepy fox", votes: 48 }, { id: "toast", label: "🍞 Toast with a face", votes: 61 }, { id: "moon", label: "🌙 Moon cat", votes: 37 }]} /> }],
    a11y: ["Before voting it's a radio group with a Vote button.", "Results read as “Toast with a face 42%, 62 votes”; your pick says “(your vote)” and shows ✓.", "The total is a status, so voting is announced."],
    props: [
      { name: "question / options", type: "string / { id; label; votes }[]", description: "The poll." },
      { name: "value", type: "string | null", description: "Controlled: the id you voted for." },
      { name: "onVote", type: "(id) => void", description: "Send the vote." },
      { name: "meta", type: "ReactNode", description: "“closes Friday”." },
    ],
  },
  leaderboard: {
    importLine: `import { Leaderboard } from "@yaykit/ui";`,
    sections: [{ id: "board", title: "Top members", description: "“You” are always shown, even below the limit.", code: `<Leaderboard entries={people} limit={4} unit="points" />`, render: () => <Card className="w-full max-w-sm p-5"><Leaderboard locale="en-US" limit={4} entries={[{ id: "n", name: "Nora S.", initials: "NS", tone: "mint", score: 1840 }, { id: "m", name: "Mia Chen", initials: "MC", tone: "berry", score: 1610, change: 1 }, { id: "s", name: "Sam Lee", initials: "SL", tone: "sky", score: 1595, change: -1 }, { id: "k", name: "Kenji P.", initials: "KP", tone: "sunny", score: 990, change: 2 }, { id: "l", name: "Leo A.", initials: "LA", score: 760 }, { id: "a", name: "Gor M.", initials: "GM", tone: "tomato", score: 410, change: 3, me: true }]} /></Card> }],
    a11y: ["An ordered list; each row reads “2. Mia Chen, 1,610 points, up 1”.", "Medals and arrows are decoration; the words carry the meaning.", "A gap before your row shows it's further down."],
    props: [
      { name: "entries", type: "{ id; name; initials; tone?; score; change?; me? }[]", description: "Any order; sorted by score." },
      { name: "limit", type: "number", default: "10", description: "Rows to show (plus you)." },
      { name: "unit", type: "string", default: "\"points\"", description: "Read after the score." },
    ],
  },
  "cookie-consent": {
    importLine: `import { CookieConsent } from "@yaykit/ui";`,
    sections: [{ id: "consent", title: "A fair cookie banner", description: "“Only needed” is as easy as “Accept all”. Choose opens a switch per kind.", code: `<CookieConsent onDecide={(allowed) => save(allowed)} policyHref="/cookies" />`, render: () => <ConsentDemo /> }],
    a11y: ["A labelled region, not a modal, so the page stays usable.", "Every choice is a real switch with its description; needed cookies say “always on”.", "Saying no takes one click, same as yes."],
    props: [
      { name: "onDecide", type: "(allowed: string[]) => void", description: "Save it and stop showing the banner." },
      { name: "categories", type: "{ id; label; description; required? }[]", description: "Defaults: needed, preferences, analytics, marketing." },
      { name: "position", type: "\"bottom\" | \"inline\"", default: "\"bottom\"", description: "Fixed at the bottom, or in the page." },
      { name: "policyHref", type: "string", description: "Link to your policy." },
    ],
  },
  "ingredient-list": {
    importLine: `import { IngredientList, formatAmount } from "@yaykit/ui";`,
    sections: [{ id: "list", title: "Scale a recipe", description: "Change the servings; amounts become kitchen fractions like ¾.", code: `<IngredientList servings={4} ingredients={[{ id: "l", amount: 1, unit: "cup", name: "red lentils" }, …]} />`, render: () => <Card className="w-full max-w-md p-5"><IngredientList locale="en-US" servings={4} ingredients={[{ id: "l", amount: 1, unit: "cup", name: "red lentils", note: "rinsed" }, { id: "o", amount: 1, name: "onion" }, { id: "s", amount: 1.5, unit: "litres", name: "stock" }, { id: "le", amount: 0.5, name: "lemon", note: "juiced" }, { id: "salt", name: "salt and pepper" }]} /></Card> }],
    a11y: ["Servings is a group with Fewer / More buttons; the new count is announced.", "Each ingredient is a checkbox named by its amount and name (“¾ cup red lentils”)."],
    props: [
      { name: "ingredients", type: "{ id; amount?; unit?; name; note? }[]", description: "Amounts for `servings` people." },
      { name: "servings", type: "number", description: "What the amounts are written for." },
      { name: "minServings / maxServings", type: "number", default: "1 / 24", description: "Limits." },
      { name: "formatAmount()", type: "function", description: "1.5 → “1½”, 333 → “335”." },
    ],
  },
  "habit-grid": {
    importLine: `import { HabitGrid, habitStreak } from "@yaykit/ui";`,
    sections: [{ id: "habits", title: "This week", code: `<HabitGrid habits={habits} onToggle={(id, isoDate, done) => save(id, isoDate, done)} />`, render: () => <HabitsDemo />, align: "start" }],
    a11y: ["A real table: habits are row headers, days are column headers.", "Each cell is a checkbox named “Walk, Sunday, Nov 29”.", "Streaks read as “4 days in a row”."],
    props: [
      { name: "habits", type: "{ id; name; emoji?; done: isoDate[] }[]", description: "What and when." },
      { name: "onToggle", type: "(id, isoDate, done) => void", description: "A cell was ticked." },
      { name: "days / end", type: "number / Date", default: "7 / today", description: "Which days to show." },
    ],
  },
  "boarding-pass": {
    importLine: `import { BoardingPass } from "@yaykit/ui";`,
    sections: [
      {
        id: "flight",
        title: "A flight",
        code: `<BoardingPass carrier="Lemon Air LA 214" from={{ code: "EVN", name: "Yerevan", time: "07:40" }} to={{ code: "TBS", name: "Tbilisi", time: "08:35" }}
  passenger="Gor Meshinyan" details={[["Gate", "B7"], ["Seat", "14C"]]} code="LA214-14C" status={{ label: "On time", tone: "ok" }} />`,
        render: () => <BoardingPass carrier="Lemon Air LA 214" from={{ code: "EVN", name: "Yerevan", time: "07:40" }} to={{ code: "TBS", name: "Tbilisi", time: "08:35" }} passenger="Gor Meshinyan" date="Fri 11 Dec" details={[["Gate", "B7"], ["Seat", "14C"], ["Boards", "07:05"]]} code="LA214-EVNTBS-14C" status={{ label: "On time", tone: "ok" }} />,
      },
      {
        id: "event",
        title: "A show",
        description: "Leave out `to` for cinemas, concerts and museums.",
        code: `<BoardingPass kind="event" carrier="Lemon Cinema" from={{ code: "20:45", name: "Moon Bakery" }} … />`,
        render: () => <BoardingPass kind="event" carrier="Lemon Cinema" from={{ code: "20:45", name: "Moon Bakery" }} passenger="2 people" passengerLabel="Tickets" details={[["Hall", "2"], ["Seats", "E5 E6"]]} code="LC-MOON-2045-E5E6" status={{ label: "Delayed 10 min", tone: "warn" }} />,
      },
    ],
    a11y: ["An article named “Lemon Air LA 214 ticket, Yerevan to Tbilisi”.", "Gate, seat and times are a description list; the QR code has its own name.", "The status shows a symbol and a word."],
    props: [
      { name: "kind", type: "\"flight\" | \"train\" | \"bus\" | \"event\"", default: "\"flight\"", description: "Icon and wording." },
      { name: "carrier / passenger / date", type: "string", description: "Who and when." },
      { name: "passengerLabel", type: "string", default: "\"Name\"", description: "Label above the passenger line." },
      { name: "from / to", type: "{ code; name; time? }", description: "to is optional." },
      { name: "details", type: "[label, value][]", description: "Gate, seat, car, hall…" },
      { name: "code", type: "string", description: "What the QR stub scans to." },
      { name: "status", type: "{ label; tone: \"ok\" | \"warn\" | \"bad\" }", description: "On time, delayed, cancelled." },
    ],
  },
};
