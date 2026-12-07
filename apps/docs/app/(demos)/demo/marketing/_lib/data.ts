/** Sample campaign data — swap for your ads and analytics API. */

export const usd = { style: "currency", currency: "USD", maximumFractionDigits: 0 } as const;

export const kpis = [
  { label: "Ad spend", value: "$3,240", trend: [380, 410, 395, 450, 420, 480, 505], help: "last 7 weeks", upIsGood: false },
  { label: "Visits", value: "12,400", trend: [1300, 1500, 1450, 1700, 1800, 2100, 2550], help: "last 7 weeks", upIsGood: true },
  { label: "Sign-ups", value: "960", trend: [90, 110, 105, 130, 140, 170, 215], help: "last 7 weeks", upIsGood: true },
  { label: "Cost per sign-up", value: "$3.38", trend: [4.2, 3.7, 3.8, 3.5, 3.0, 2.8, 2.35], help: "falling — good", upIsGood: false },
];

export const funnel = [
  { label: "Saw an ad", value: 84000 },
  { label: "Visited", value: 12400 },
  { label: "Added to cart", value: 3100 },
  { label: "Signed up", value: 960 },
];

export const weeklySpend = [
  { week: "W41", social: 220, search: 110, email: 50 },
  { week: "W42", social: 240, search: 120, email: 50 },
  { week: "W43", social: 230, search: 115, email: 50 },
  { week: "W44", social: 270, search: 130, email: 50 },
  { week: "W45", social: 250, search: 120, email: 50 },
  { week: "W46", social: 290, search: 140, email: 50 },
  { week: "W47", social: 300, search: 155, email: 50 },
];

export const channelShare = [
  { label: "Social", value: 1800 },
  { label: "Search", value: 890 },
  { label: "Email", value: 350 },
  { label: "Creators", value: 200 },
];

export type Campaign = { id: string; name: string; channel: string; status: "live" | "paused" | "ended"; spend: number; signups: number };

export const campaigns: Campaign[] = [
  { id: "c1", name: "Holo week", channel: "Social", status: "live", spend: 920, signups: 310 },
  { id: "c2", name: "Back to school", channel: "Search", status: "live", spend: 640, signups: 170 },
  { id: "c3", name: "Cat lovers", channel: "Social", status: "paused", spend: 410, signups: 96 },
  { id: "c4", name: "November newsletter", channel: "Email", status: "ended", spend: 180, signups: 140 },
  { id: "c5", name: "Creator unboxing", channel: "Creators", status: "live", spend: 200, signups: 88 },
  { id: "c6", name: "Gift packs", channel: "Search", status: "live", spend: 250, signups: 61 },
  { id: "c7", name: "Matte foxes", channel: "Social", status: "ended", spend: 470, signups: 72 },
  { id: "c8", name: "Win-back", channel: "Email", status: "paused", spend: 170, signups: 23 },
];

export const statusTone = { live: "mint", paused: "sunny", ended: "paper" } as const;
