/** Sample people data — swap for your HR system. */
import type { AvatarStatusValue, AvatarTone } from "@yaykit/ui";

export type Person = { id: string; name: string; role: string; team: string; status: AvatarStatusValue; started: string; tone: AvatarTone; location: string };

export const people: Person[] = [
  { id: "p1", name: "Ani Martirosyan", role: "Designer", team: "Design", status: "online", started: "2022-03", tone: "tomato", location: "Yerevan" },
  { id: "p2", name: "Sam Lee", role: "Ads lead", team: "Marketing", status: "busy", started: "2021-09", tone: "sky", location: "Remote" },
  { id: "p3", name: "Lusine Hakobyan", role: "People partner", team: "People", status: "online", started: "2020-01", tone: "mint", location: "Yerevan" },
  { id: "p4", name: "Karen Petrosyan", role: "Print technician", team: "Studio", status: "away", started: "2023-06", tone: "sunny", location: "Yerevan" },
  { id: "p5", name: "Mia Chen", role: "Engineer", team: "Product", status: "online", started: "2024-02", tone: "berry", location: "Remote" },
  { id: "p6", name: "Ben Okafor", role: "Support", team: "Customers", status: "offline", started: "2023-11", tone: "sky", location: "Lagos" },
  { id: "p7", name: "Nare Sargsyan", role: "Illustrator", team: "Design", status: "busy", started: "2022-08", tone: "sunny", location: "Gyumri" },
  { id: "p8", name: "Tom Weber", role: "Engineer", team: "Product", status: "away", started: "2025-01", tone: "tomato", location: "Berlin" },
  { id: "p9", name: "Rosa Díaz", role: "Packer", team: "Studio", status: "online", started: "2024-05", tone: "mint", location: "Yerevan" },
];

export const hiring = [
  { label: "Applied", value: 214 },
  { label: "Screened", value: 61 },
  { label: "Interviewed", value: 22 },
  { label: "Offer", value: 5 },
  { label: "Hired", value: 4 },
];

export const headcount = [
  { month: "Jun", people: 38 },
  { month: "Jul", people: 39 },
  { month: "Aug", people: 41 },
  { month: "Sep", people: 42 },
  { month: "Oct", people: 45 },
  { month: "Nov", people: 48 },
];

export const timeOff = [
  { name: "Karen Petrosyan", why: "Holiday", until: "Dec 2" },
  { name: "Tom Weber", why: "Sick day", until: "Tomorrow" },
  { name: "Ben Okafor", why: "Parental leave", until: "Jan 15" },
];

export const openRoles = [
  { title: "Senior illustrator", team: "Design", applicants: 48, stage: "Interviews" },
  { title: "Support (Spanish)", team: "Customers", applicants: 31, stage: "Screening" },
  { title: "Frontend engineer", team: "Product", applicants: 96, stage: "Offer out" },
];
