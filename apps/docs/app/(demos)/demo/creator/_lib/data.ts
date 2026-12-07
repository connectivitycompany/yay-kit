/** Sample studio data. Swap for your own store. */
export const studio = { name: "Mira Studio", owner: "Mira", initials: "MK" };

export interface Project { id: string; name: string; client: string; due: string; progress: number; tone: "tomato" | "sunny" | "mint" | "paper" }
export const projects: Project[] = [
  { id: "p1", name: "Bakery rebrand", client: "Crumb & Co", due: "Fri", progress: 72, tone: "sunny" },
  { id: "p2", name: "Podcast cover art", client: "Small Talk", due: "Next Tue", progress: 35, tone: "mint" },
  { id: "p3", name: "Shop product shots", client: "Fern Ceramics", due: "Dec 12", progress: 10, tone: "paper" },
];

export const schedule = [
  { time: "10:00", what: "Call with Crumb & Co", where: "Video" },
  { time: "13:30", what: "Edit podcast covers", where: "Focus time" },
  { time: "16:00", what: "Send Fern a quote", where: "Email" },
];

export const earnings = [
  { month: "Jun", paid: 3200 }, { month: "Jul", paid: 4100 }, { month: "Aug", paid: 2800 },
  { month: "Sep", paid: 5200 }, { month: "Oct", paid: 4700 }, { month: "Nov", paid: 6100 },
];

export const setup = [
  { id: "profile", title: "Add your studio name and logo", description: "It shows on quotes and invoices." },
  { id: "rates", title: "Set your day rate", description: "Used to price new quotes. You can change it per project." },
  { id: "client", title: "Add your first client", description: "Name and email is enough to start." },
  { id: "pay", title: "Connect payouts", description: "So clients can pay invoices by card." },
];
