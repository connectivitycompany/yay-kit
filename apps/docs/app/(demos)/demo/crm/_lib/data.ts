/* Sample CRM data. Replace with your database. */
import type { KanbanColumn } from "@yaykit/ui";

export type Contact = { id: string; name: string; company: string; email: string; stage: string; value: number; owner: string; tone: "tomato" | "sunny" | "mint" | "sky" | "berry" };

export const contacts: Contact[] = [
  ["Ana Petrosyan", "Paper Cat Café", "Lead", 1200, "tomato"],
  ["Ben Okafor", "Holo Records", "Qualified", 4800, "sunny"],
  ["Cleo Martin", "Fern & Co", "Proposal", 2600, "mint"],
  ["Dev Rao", "Tiny Tomato", "Won", 900, "sky"],
  ["Eli Novak", "Night Owl Books", "Lead", 3100, "berry"],
  ["Fay Lindqvist", "Sunny Skates", "Proposal", 5400, "tomato"],
  ["Gus Moreno", "Pixel Bakery", "Qualified", 1700, "sunny"],
  ["Hana Sato", "Moss Studio", "Won", 2300, "mint"],
].map(([name, company, stage, value, tone], i) => ({
  id: String(i + 1),
  name: name as string,
  company: company as string,
  email: `${(name as string).split(" ")[0]!.toLowerCase()}@example.com`,
  stage: stage as string,
  value: value as number,
  owner: i % 2 ? "You" : "Mara",
  tone: tone as Contact["tone"],
}));

export const stages = ["Lead", "Qualified", "Proposal", "Won"];

export const board = (): KanbanColumn[] =>
  stages.map((s) => ({
    id: s.toLowerCase(),
    title: s,
    cards: contacts.filter((c) => c.stage === s).map((c) => ({ id: c.id, title: c.company, contact: c.name, value: c.value, tone: c.tone })),
  }));
