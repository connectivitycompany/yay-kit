/** Projects, people and tasks. Swap for your API (the browser keeps edits). */
import type { Person } from "@yaykit/ui";

export const KEY = "tasklane-tasks";

export const team: Person[] = [
  { id: "ani", name: "Ani Martirosyan", initials: "AM", tone: "tomato" },
  { id: "sam", name: "Sam Lee", initials: "SL", tone: "sky" },
  { id: "mia", name: "Mia Chen", initials: "MC", tone: "berry" },
  { id: "levon", name: "Levon Avagyan", initials: "LA", tone: "mint" },
];
export const meId = "ani";
export const person = (id?: string) => team.find((p) => p.id === id);

export const projects = [
  { id: "web", name: "Website relaunch", color: "bg-primary", calendar: 1 as const },
  { id: "app", name: "Mobile app", color: "bg-accent", calendar: 2 as const },
  { id: "brand", name: "Brand refresh", color: "bg-success", calendar: 3 as const },
];

export type Section = "todo" | "doing" | "review" | "done";
export const sections: { id: Section; name: string }[] = [
  { id: "todo", name: "To do" },
  { id: "doing", name: "In progress" },
  { id: "review", name: "In review" },
  { id: "done", name: "Done" },
];

export type Priority = "low" | "medium" | "high";
export interface Task {
  id: string;
  project: string;
  title: string;
  section: Section;
  assignee?: string;
  start: string; // yyyy-mm-dd
  due: string; // yyyy-mm-dd
  priority: Priority;
  description?: string;
  subtasks: { id: string; title: string; done: boolean }[];
  tags?: string[];
}

export const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const fromIso = (s: string) => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y!, m! - 1, d!);
};
const day = (n: number) => iso(new Date(Date.now() + n * 86_400_000));

export function seed(): Task[] {
  return [
    { id: "t1", project: "web", title: "Write homepage copy", section: "doing", assignee: "ani", start: day(-3), due: day(1), priority: "high", description: "Short, friendly, and about what people can do. Max 3 lines in the hero.", subtasks: [{ id: "a", title: "Hero line", done: true }, { id: "b", title: "Feature blurbs", done: false }, { id: "c", title: "FAQ answers", done: false }], tags: ["Copy"] },
    { id: "t2", project: "web", title: "New pricing page", section: "todo", assignee: "sam", start: day(1), due: day(6), priority: "medium", subtasks: [{ id: "a", title: "Compare plans table", done: false }], tags: ["Design"] },
    { id: "t3", project: "web", title: "Fix checkout on Safari", section: "review", assignee: "levon", start: day(-5), due: day(-1), priority: "high", description: "The pay button doesn't respond on iOS 18 Safari.", subtasks: [], tags: ["Bug"] },
    { id: "t4", project: "web", title: "Launch announcement email", section: "todo", assignee: "mia", start: day(4), due: day(8), priority: "medium", subtasks: [], tags: ["Copy"] },
    { id: "t5", project: "web", title: "Set up analytics", section: "done", assignee: "levon", start: day(-10), due: day(-6), priority: "low", subtasks: [{ id: "a", title: "Add events", done: true }] },
    { id: "t6", project: "web", title: "Accessibility pass", section: "todo", assignee: "ani", start: day(2), due: day(9), priority: "high", description: "Keyboard, contrast and screen reader check on every page.", subtasks: [{ id: "a", title: "Keyboard paths", done: false }, { id: "b", title: "Contrast", done: false }], tags: ["QA"] },
    { id: "t7", project: "web", title: "Image optimisation", section: "doing", assignee: "sam", start: day(-1), due: day(3), priority: "low", subtasks: [] },
    { id: "a1", project: "app", title: "Push notification settings", section: "doing", assignee: "levon", start: day(-2), due: day(4), priority: "medium", subtasks: [] },
    { id: "a2", project: "app", title: "Onboarding screens", section: "todo", assignee: "mia", start: day(3), due: day(10), priority: "high", subtasks: [] },
    { id: "b1", project: "brand", title: "New sticker mascot", section: "review", assignee: "mia", start: day(-6), due: day(2), priority: "medium", subtasks: [] },
  ];
}
