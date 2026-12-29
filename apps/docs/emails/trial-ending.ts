import { button, card, font, line, money, page, plain, safe, space, table, textLink, theme, type Email, type Theme } from "./base";

/* Says plainly what happens if they do nothing. That's the question everyone has. */
export type TrialEnding = { name: string; days: number; ends: string; made: { count: number; what: string }[]; plan: string; amount: number; currency: string; url: string; exportUrl: string };

export const sample: TrialEnding = {
  name: "Mika",
  days: 3,
  ends: "Thursday, 31 December",
  made: [{ count: 4, what: "projects" }, { count: 27, what: "drawings" }, { count: 3, what: "people" }],
  plan: "Studio",
  amount: 2900,
  currency: "EUR",
  url: "https://example.com/plans",
  exportUrl: "https://example.com/export",
};

const trialEnding = (data: TrialEnding, t: Theme = theme): Email => {
  const price = money(data.amount, data.currency), left = `${data.days} ${data.days === 1 ? "day" : "days"}`, subject = `Your trial ends in ${left}`;
  const made = data.made.map((m) => `<td valign="top" style="padding:16px 8px 16px 0"><p style="margin:0;font:800 32px/1 ${font};letter-spacing:-1px;color:${t.text}">${safe(m.count)}</p>${line(safe(m.what), t.muted, 15)}</td>`).join("");
  const body = card(
    `${table(`<tr><td width="104" valign="middle" style="font:800 104px/0.85 ${font};letter-spacing:-5px;color:${t.primary}">${safe(data.days)}</td><td valign="middle" style="padding-left:14px;font:800 28px/1.1 ${font};letter-spacing:-0.8px;color:${t.text}">${data.days === 1 ? "day" : "days"} left<br>of your trial</td></tr>`)}
${space(20)}
${line(`Hello ${safe(data.name)}. Here's what you've made so far:`, t.text)}
${table(`<tr>${made}</tr>`, `border-top:1px solid ${t.line};border-bottom:1px solid ${t.line};margin:14px 0 22px`)}
${line(`Keep all of it on the ${safe(data.plan)} plan for <strong>${price} a month</strong>. If you do nothing, the trial stops on ${safe(data.ends)}. We don't charge you, and your work stays safe for 60 days.`, t.text)}
${space(24)}
${button("Keep my work", data.url, t.primary, t.onPrimary)}
${space(16)}
${textLink("Download everything instead", data.exportUrl, t.text)}`,
    t,
  );
  const text = plain(`${left} left of your trial.`, `Hello ${data.name}. So far you've made ${data.made.map((m) => `${m.count} ${m.what}`).join(", ")}.`, `Keep it all on the ${data.plan} plan for ${price} a month: ${data.url}`, `If you do nothing, the trial stops on ${data.ends}. We don't charge you, and your work stays safe for 60 days.`, `Download everything instead: ${data.exportUrl}`);
  return { subject, html: page({ subject, peek: "Nothing is charged unless you choose a plan.", body, theme: t }), text };
};

export default trialEnding;
