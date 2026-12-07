/* Your studio's details. Edit this file first. On yaykit.dev it lives at /demo/studio. */
import type { ScheduleEvent } from "@yaykit/ui";

export const BASE = "/demo/studio";
export const studio = {
  name: "Forma Pilates",
  tagline: "Strong, slow, kind movement.",
  address: "12 Abovyan St, Yerevan",
  hours: "Mon–Sat · 7:00–21:00",
  phone: "+374 10 123456",
};

export const classes = [
  { name: "Reformer", length: "50 min", level: "All levels", tone: "bg-primary text-on-primary", blurb: "Springs, straps and a lot of core." },
  { name: "Mat flow", length: "45 min", level: "Beginner", tone: "bg-success text-on-success", blurb: "Just you, a mat and steady breathing." },
  { name: "Stretch", length: "40 min", level: "All levels", tone: "bg-accent text-on-accent", blurb: "Slow mobility to undo your desk day." },
];

export const week: ScheduleEvent[] = [
  { id: "1", title: "Reformer", day: 0, start: "08:00", end: "08:50", tone: "tomato", note: "Ana" },
  { id: "2", title: "Mat flow", day: 0, start: "18:00", end: "18:45", tone: "mint", note: "Tom" },
  { id: "3", title: "Stretch", day: 1, start: "12:30", end: "13:10", tone: "sunny" },
  { id: "4", title: "Reformer", day: 2, start: "08:00", end: "08:50", tone: "tomato" },
  { id: "5", title: "Mat flow", day: 3, start: "19:00", end: "19:45", tone: "mint" },
  { id: "6", title: "Reformer", day: 4, start: "17:30", end: "18:20", tone: "tomato" },
  { id: "7", title: "Stretch", day: 5, start: "10:00", end: "10:40", tone: "sunny" },
];

export const plans = [
  { name: "Drop-in", price: "$18", per: "per class", features: ["Any class", "Mat & towel included"] },
  { name: "8 classes", price: "$120", per: "per month", features: ["Book 2 weeks ahead", "Bring a friend once"], popular: true },
  { name: "Unlimited", price: "$190", per: "per month", features: ["Every class", "Free private intro"] },
];

export const team = [
  { name: "Ana", role: "Founder · Reformer", tone: "tomato" as const },
  { name: "Tom", role: "Mat & breath", tone: "mint" as const },
  { name: "Mara", role: "Stretch & mobility", tone: "sunny" as const },
];

export const slots = [
  { time: "08:00", note: "3 left" },
  { time: "10:00", available: false },
  { time: "12:30" },
  { time: "17:30", note: "1 left" },
  { time: "18:00" },
  { time: "19:00", available: false },
];
