import type { Email, Theme } from "@/emails/base";
import booking, { sample as bookingSample } from "@/emails/booking";
import invite, { sample as inviteSample } from "@/emails/invite";
import newsletter, { sample as newsletterSample } from "@/emails/newsletter";
import onItsWay, { sample as onItsWaySample } from "@/emails/on-its-way";
import passwordReset, { sample as resetSample } from "@/emails/password-reset";
import receipt, { sample as receiptSample } from "@/emails/receipt";
import signInCode, { sample as codeSample } from "@/emails/sign-in-code";
import welcome, { sample as welcomeSample } from "@/emails/welcome";
import confirmEmail, { sample as confirmEmailSample } from "@/emails/confirm-email";
import newSignIn, { sample as newSignInSample } from "@/emails/new-sign-in";
import invoice, { sample as invoiceSample } from "@/emails/invoice";
import paymentFailed, { sample as paymentFailedSample } from "@/emails/payment-failed";
import refund, { sample as refundSample } from "@/emails/refund";
import trialEnding, { sample as trialEndingSample } from "@/emails/trial-ending";
import planCancelled, { sample as planCancelledSample } from "@/emails/plan-cancelled";
import leftInCart, { sample as leftInCartSample } from "@/emails/left-in-cart";
import event, { sample as eventSample } from "@/emails/event";
import productUpdate, { sample as productUpdateSample } from "@/emails/product-update";
import weeklyReport, { sample as weeklyReportSample } from "@/emails/weekly-report";
import howDidItGo, { sample as howDidItGoSample } from "@/emails/how-did-it-go";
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
  "on-its-way": (t) => onItsWay(onItsWaySample, t),
  booking: (t) => booking(bookingSample, t),
  "sign-in-code": (t) => signInCode(codeSample, t),
  "confirm-email": (t) => confirmEmail(confirmEmailSample, t),
  "new-sign-in": (t) => newSignIn(newSignInSample, t),
  "invoice": (t) => invoice(invoiceSample, t),
  "payment-failed": (t) => paymentFailed(paymentFailedSample, t),
  "refund": (t) => refund(refundSample, t),
  "trial-ending": (t) => trialEnding(trialEndingSample, t),
  "plan-cancelled": (t) => planCancelled(planCancelledSample, t),
  "left-in-cart": (t) => leftInCart(leftInCartSample, t),
  "event": (t) => event(eventSample, t),
  "product-update": (t) => productUpdate(productUpdateSample, t),
  "weekly-report": (t) => weeklyReport(weeklyReportSample, t),
  "how-did-it-go": (t) => howDidItGo(howDidItGoSample, t),
  newsletter: (t) => newsletter(newsletterSample, t),
};

export const renderEmail = (slug: string, look = "sage") => make[slug]!(emailTheme(look));
export const emailDemo = (slug: string, look = "sage") => `/demo/email/${slug}/${look}`;
