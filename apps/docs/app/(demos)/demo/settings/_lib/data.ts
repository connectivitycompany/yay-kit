/** Workspace settings data. Swap for your API. */
import type { Plan } from "@yaykit/ui";

export const workspace = { name: "Lemon Studio", slug: "lemon-studio" };
export const me = { name: "Ani Martirosyan", email: "ani@lemon.studio", initials: "AM", tone: "tomato" as const };

export type Role = "owner" | "admin" | "editor" | "viewer";
export const roles: { id: Role; label: string; description: string }[] = [
  { id: "owner", label: "Owner", description: "Everything, including billing" },
  { id: "admin", label: "Admin", description: "Manage people and settings" },
  { id: "editor", label: "Editor", description: "Create and edit work" },
  { id: "viewer", label: "Viewer", description: "Look, comment, no edits" },
];

export interface Member { id: string; name: string; email: string; initials: string; tone: "tomato" | "sky" | "berry" | "mint" | "sunny"; role: Role; lastActive: string; pending?: boolean }
export const members: Member[] = [
  { id: "ani", ...me, role: "owner", lastActive: "Now" },
  { id: "sam", name: "Sam Lee", email: "sam@lemon.studio", initials: "SL", tone: "sky", role: "admin", lastActive: "2 hours ago" },
  { id: "mia", name: "Mia Chen", email: "mia@lemon.studio", initials: "MC", tone: "berry", role: "editor", lastActive: "Yesterday" },
  { id: "levon", name: "Levon Avagyan", email: "levon@lemon.studio", initials: "LA", tone: "mint", role: "editor", lastActive: "3 days ago" },
  { id: "inv1", name: "nare@studio.am", email: "nare@studio.am", initials: "NS", tone: "sunny", role: "viewer", lastActive: "Invite sent 2 days ago", pending: true },
];

export const permissions = [
  { id: "view", label: "View projects" },
  { id: "edit", label: "Create and edit projects" },
  { id: "delete", label: "Delete projects" },
  { id: "invite", label: "Invite people" },
  { id: "roles", label: "Change roles" },
  { id: "billing", label: "Manage billing" },
  { id: "keys", label: "Manage API keys" },
];
export const defaultGrants: Record<string, string[]> = {
  view: ["admin", "editor", "viewer"],
  edit: ["admin", "editor"],
  delete: ["admin"],
  invite: ["admin"],
  roles: ["admin"],
  billing: [],
  keys: ["admin"],
};

export const plans: Plan[] = [
  { id: "free", name: "Free", price: { monthly: 0, yearly: 0 }, description: "For trying things out.", features: ["3 projects", "2 members", "Community help"] },
  { id: "team", name: "Team", price: { monthly: 12, yearly: 10 }, description: "For small teams.", features: ["Unlimited projects", "10 members", "Roles & permissions", "Email help"], popular: true },
  { id: "business", name: "Business", price: { monthly: 29, yearly: 24 }, description: "For growing companies.", features: ["Everything in Team", "Unlimited members", "Audit log", "SSO & priority help"] },
];

export const invoices = [
  { id: "INV-0012", date: "Dec 1, 2026", amount: "$48.00", status: "Paid" },
  { id: "INV-0011", date: "Nov 1, 2026", amount: "$48.00", status: "Paid" },
  { id: "INV-0010", date: "Oct 1, 2026", amount: "$36.00", status: "Paid" },
];

export interface ApiKey { id: string; name: string; prefix: string; created: string; lastUsed: string }
export const apiKeys: ApiKey[] = [
  { id: "k1", name: "Website", prefix: "lmn_live_8f3a", created: "Oct 3, 2026", lastUsed: "Today" },
  { id: "k2", name: "Zapier", prefix: "lmn_live_c21d", created: "Aug 18, 2026", lastUsed: "2 weeks ago" },
];

export const audit = [
  { id: "a1", who: "Sam Lee", what: "changed Mia Chen's role to Editor", when: "Today, 10:42", kind: "people" },
  { id: "a2", who: "Ani Martirosyan", what: "created API key “Website”", when: "Oct 3, 09:15", kind: "security" },
  { id: "a3", who: "Ani Martirosyan", what: "upgraded to the Team plan", when: "Sep 30, 16:02", kind: "billing" },
  { id: "a4", who: "Sam Lee", what: "invited nare@studio.am as Viewer", when: "Dec 5, 11:20", kind: "people" },
  { id: "a5", who: "Levon Avagyan", what: "signed in from a new device (Chrome, Yerevan)", when: "Dec 4, 08:03", kind: "security" },
];
