import type { Email, Theme } from "@/emails/base";
import invite, { sample as inviteSample } from "@/emails/invite";
import passwordReset, { sample as resetSample } from "@/emails/password-reset";
import receipt, { sample as receiptSample } from "@/emails/receipt";
import welcome, { sample as welcomeSample } from "@/emails/welcome";
import { emailCatalog } from "./email-catalog";
import { presets, seasons, type Palette } from "./looks";

export const findEmail = (slug: string) => emailCatalog.find((e) => e.slug === slug);

export const emailLooks: Record<string, { label: string; light: Palette }> = { ...presets, ...seasons };

const mix = (a: string, b: string, part: number) =>
  `#${[1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * part + parseInt(b.slice(i, i + 2), 16) * (1 - part)).toString(16).padStart(2, "0")).join("")}`;

export const emailTheme = (look: string): Theme => {
  const p = (emailLooks[look] ?? presets.sage!).light;
  return { canvas: p.canvas, surface: p.surface, line: mix(p.fg, p.surface, 0.15), text: p.fg, muted: p["fg-muted"], primary: p.primary, onPrimary: p["on-primary"], accent: p.accent, onAccent: p["on-accent"] };
};

const make: Record<string, (t: Theme) => Email> = {
  receipt: (t) => receipt(receiptSample, t),
  welcome: (t) => welcome(welcomeSample, t),
  "password-reset": (t) => passwordReset(resetSample, t),
  invite: (t) => invite(inviteSample, t),
};

export const renderEmail = (slug: string, look = "sage") => make[slug]!(emailTheme(look));
export const emailDemo = (slug: string, look = "sage") => `/demo/email/${slug}/${look}`;
