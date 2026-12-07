/** Workspaces, channels, people and messages. Swap for your realtime backend. */
import type { Person } from "@yaykit/ui";

export const me: Person = { id: "me", name: "Ani Martirosyan", initials: "AM", tone: "tomato", handle: "ani" };
export const people: Person[] = [
  me,
  { id: "sam", name: "Sam Lee", initials: "SL", tone: "sky", handle: "sam" },
  { id: "mia", name: "Mia Chen", initials: "MC", tone: "berry", handle: "mia" },
  { id: "levon", name: "Levon Avagyan", initials: "LA", tone: "mint", handle: "levon" },
  { id: "nare", name: "Nare Sargsyan", initials: "NS", tone: "sunny", handle: "nare" },
  { id: "bot", name: "Deploy Bot", initials: "DB", tone: "mint", handle: "deploy", bot: true },
];
export const presence: Record<string, "online" | "away" | "busy" | "offline"> = { me: "online", sam: "online", mia: "busy", levon: "away", nare: "offline", bot: "online" };
export const byId = (id: string) => people.find((p) => p.id === id)!;

export const workspaces = [
  { id: "lemon", name: "Lemon Studio", letter: "L", tone: "bg-primary text-on-primary" },
  { id: "club", name: "Sticker Club", letter: "S", tone: "bg-accent text-on-accent" },
  { id: "home", name: "Family", letter: "F", tone: "bg-success text-on-success" },
];

export interface Channel { id: string; name: string; topic: string; kind: "channel" | "dm"; unread?: number; mentions?: number; members: string[] }
export const channels: Channel[] = [
  { id: "general", name: "general", topic: "Company-wide news and wins 🎉", kind: "channel", members: ["me", "sam", "mia", "levon", "nare", "bot"] },
  { id: "design", name: "design", topic: "Crits, Figma links and sticker sketches", kind: "channel", unread: 4, mentions: 1, members: ["me", "mia", "nare"] },
  { id: "launch", name: "launch-week", topic: "Everything for Friday's launch", kind: "channel", unread: 12, members: ["me", "sam", "mia", "levon", "bot"] },
  { id: "random", name: "random", topic: "Cats, coffee, and everything else", kind: "channel", members: ["me", "sam", "mia", "levon", "nare"] },
  { id: "dm-sam", name: "Sam Lee", topic: "", kind: "dm", unread: 1, members: ["me", "sam"] },
  { id: "dm-mia", name: "Mia Chen", topic: "", kind: "dm", members: ["me", "mia"] },
  { id: "dm-levon", name: "Levon Avagyan", topic: "", kind: "dm", members: ["me", "levon"] },
];

export interface Msg { id: string; channel: string; author: string; at: Date; text: string; reactions?: { emoji: string; label: string; count: number; reacted?: boolean }[]; thread?: Msg[]; edited?: boolean }

const t = (h: number, m: number, dayOffset = 0) => {
  const d = new Date();
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + dayOffset, h, m);
};

export const seed: Msg[] = [
  { id: "m1", channel: "general", author: "levon", at: t(9, 2, -1), text: "Morning all! Reminder: retro at 4pm today ☕" },
  { id: "m2", channel: "general", author: "bot", at: t(17, 40, -1), text: "✅ Deployed yaykit-docs@main to production (2m 14s)." },
  { id: "m3", channel: "general", author: "sam", at: t(9, 12), text: "We hit 1,000 orders this week! Thank you everyone 🍋", reactions: [{ emoji: "🎉", label: "party", count: 5 }, { emoji: "🍋", label: "lemon", count: 3, reacted: true }],
    thread: [
      { id: "m3r1", channel: "general", author: "mia", at: t(9, 15), text: "Holo foxes did a LOT of that 🦊" },
      { id: "m3r2", channel: "general", author: "levon", at: t(9, 20), text: "Let's celebrate on Friday after the launch." },
      { id: "m3r3", channel: "general", author: "me", at: t(9, 31), text: "Cake is on me 🎂" },
    ] },
  { id: "m4", channel: "general", author: "sam", at: t(9, 13), text: "Full numbers are in the dashboard." },
  { id: "m5", channel: "general", author: "nare", at: t(10, 5), text: "New sticker sheet is ready for review — @ani can you take a look before lunch?" },
  { id: "d1", channel: "design", author: "mia", at: t(8, 50), text: "Two options for the launch banner. I lean towards B." },
  { id: "d2", channel: "design", author: "nare", at: t(8, 58), text: "B for sure. The olive pops on the sage background." , reactions: [{ emoji: "👍", label: "thumbs up", count: 2 }] },
  { id: "l1", channel: "launch", author: "levon", at: t(11, 0), text: "Checklist for Friday is pinned. 9 of 14 done." },
  { id: "l2", channel: "launch", author: "bot", at: t(11, 4), text: "🚧 Preview build ready: launch-page-v3" },
  { id: "r1", channel: "random", author: "mia", at: t(12, 30), text: "The office cat is asleep on the printer again 🐈" },
  { id: "s1", channel: "dm-sam", author: "sam", at: t(10, 44), text: "Got 5 minutes to look at the pricing copy?" },
  { id: "s2", channel: "dm-mia", author: "mia", at: t(9, 0, -1), text: "Sending you the fonts now." },
  { id: "v1", channel: "dm-levon", author: "levon", at: t(16, 0, -1), text: "Thanks for the help today!" },
];

/** Who answers when you post, and what they say. */
export const autoReply: Record<string, { from: string; text: string }> = {
  general: { from: "sam", text: "Love it 🙌" },
  design: { from: "mia", text: "👀 Looking now" },
  launch: { from: "levon", text: "Added to the checklist ✅" },
  random: { from: "mia", text: "😂" },
  "dm-sam": { from: "sam", text: "Perfect, thanks!" },
  "dm-mia": { from: "mia", text: "On it!" },
  "dm-levon": { from: "levon", text: "👍" },
};
