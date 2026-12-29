import { button, card, facts, heading, line, money, page, plain, safe, space, textLink, theme, type Email, type Theme } from "./base";

/* Most failed payments are an expired card, so it stays calm: what happened, what we'll do, what they can do. */
export type PaymentFailed = { name: string; plan: string; amount: number; currency: string; card: string; reason: string; retry: string; until: string; url: string; helpUrl: string };

export const sample: PaymentFailed = {
  name: "Mika",
  plan: "Studio plan, monthly",
  amount: 2900,
  currency: "EUR",
  card: "Visa ending 4242",
  reason: "The card has expired",
  retry: "Friday, 1 January",
  until: "11 January",
  url: "https://example.com/billing/card",
  helpUrl: "https://example.com/help",
};

const paymentFailed = (data: PaymentFailed, t: Theme = theme): Email => {
  const price = money(data.amount, data.currency), subject = `Your ${price} payment didn't go through`;
  const rows: [string, string][] = [["Plan", data.plan], ["Card", data.card], ["Reason", data.reason], ["Next try", data.retry]];
  const body = card(
    `${line(`Hello ${safe(data.name)},`, t.muted)}
${space(4)}
${heading(`We couldn't collect ${price}`, t.text, 36)}
${space(18)}
${facts(rows, t)}
${space(22)}
${line(`A new card fixes it in a minute. Your account works as usual until ${safe(data.until)}, and nothing gets deleted.`, t.text)}
${space(24)}
${button("Use another card", data.url, t.primary, t.onPrimary)}
${space(16)}
${textLink("Ask us a question", data.helpUrl, t.text)}`,
    t,
    t.accent,
  );
  const text = plain(`Hello ${data.name}, we couldn't collect ${price}.`, rows.map((r) => r.join(": ")).join("\n"), `Your account works as usual until ${data.until}, and nothing gets deleted.`, `Use another card: ${data.url}`, `Ask us a question: ${data.helpUrl}`);
  return { subject, html: page({ subject, peek: `${data.reason}. Your account works until ${data.until}.`, body, theme: t }), text };
};

export default paymentFailed;
