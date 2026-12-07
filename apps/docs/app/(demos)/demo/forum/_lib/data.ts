/** Forum threads, people and notifications. Swap for your API. */
import type { AppNotification, Comment, LeaderboardEntry, SocialAuthor } from "@yaykit/ui";

export const forumName = "Sticker Club";

const ani = { name: "Ani M.", initials: "AM", tone: "tomato" as const };
const sam = { name: "Sam Lee", initials: "SL", tone: "sky" as const };
const mia = { name: "Mia Chen", initials: "MC", tone: "berry" as const };
const nare = { name: "Nare S.", initials: "NS", tone: "mint" as const };
const h = (n: number) => new Date(Date.now() - n * 3_600_000);

export interface Thread {
  id: string;
  title: string;
  category: string;
  author: SocialAuthor;
  at: Date;
  body: string;
  pinned?: boolean;
  poll?: { question: string; options: { id: string; label: string; votes: number }[] };
  comments: Comment[];
}

export const categories = ["All", "Show & tell", "Printing", "Help", "Swaps"];

export const threads: Thread[] = [
  {
    id: "t1", title: "Vote: next month's club sticker", category: "Show & tell", author: nare, at: h(5), pinned: true,
    body: "Three designs made the shortlist. The winner gets printed and sent to every member. Voting closes Friday.",
    poll: { question: "Which one should we print?", options: [{ id: "fox", label: "🦊 Sleepy fox", votes: 48 }, { id: "toast", label: "🍞 Toast with a face", votes: 61 }, { id: "moon", label: "🌙 Moon cat", votes: 37 }] },
    comments: [
      { id: "c1", author: sam, at: h(4), text: "Toast with a face. Obviously.", likes: 14, replies: [{ id: "c2", author: mia, at: h(3), text: "The fox is way cuter, sorry Sam 😅", likes: 6 }] },
      { id: "c3", author: ani, at: h(2), text: "Could we do a holo version of the winner?", likes: 9, replies: [{ id: "c4", author: nare, badge: "Mod", at: h(1), text: "If we get 150 votes, yes!" }] },
    ],
  },
  {
    id: "t2", title: "Why does my matte vinyl curl at the corners?", category: "Help", author: sam, at: h(20),
    body: "Printed 200 matte stickers and the corners lift after a day. Is it the cut, the paper or the laminate?",
    comments: [{ id: "c1", author: mia, at: h(18), text: "Usually the laminate shrinking. Let prints dry 24h before laminating.", likes: 22 }],
  },
  {
    id: "t3", title: "Swap: 10 holo cats for anything with mushrooms", category: "Swaps", author: mia, at: h(30),
    body: "Have 10 of my holo cats left. Looking for mushroom stickers, any style!",
    comments: [],
  },
  {
    id: "t4", title: "My first die-cut run 🎉", category: "Show & tell", author: ani, at: h(52),
    body: "Took three tries to get the bleed right but they're finally here.",
    comments: [{ id: "c1", author: sam, at: h(50), text: "Clean cuts! What machine?", likes: 3 }],
  },
];

export const leaders: LeaderboardEntry[] = [
  { id: "nare", name: "Nare S.", initials: "NS", tone: "mint", score: 1840, change: 0 },
  { id: "mia", name: "Mia Chen", initials: "MC", tone: "berry", score: 1610, change: 1 },
  { id: "sam", name: "Sam Lee", initials: "SL", tone: "sky", score: 1595, change: -1 },
  { id: "karen", name: "Karen P.", initials: "KP", tone: "sunny", score: 990, change: 2 },
  { id: "levon", name: "Levon A.", initials: "LA", tone: "sky", score: 760 },
  { id: "you", name: "Ani M.", initials: "AM", tone: "tomato", score: 410, change: 3, me: true },
];

export const notifications: AppNotification[] = [
  { id: "n1", icon: "💬", title: "Nare replied to you", body: "“If we get 150 votes, yes!”", at: h(1) },
  { id: "n2", icon: "♥", title: "Sam liked your post", body: "My first die-cut run 🎉", at: h(6) },
  { id: "n3", icon: "🏅", title: "You moved up 3 places", body: "You're #6 this month.", at: h(26), read: true },
];
