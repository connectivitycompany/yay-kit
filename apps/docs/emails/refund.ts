import { button, facts, font, heading, line, money, page, plain, safe, space, table, theme, type Email, type Theme } from "./base";

/* The one thing people want to know is when they'll see the money, so that's the headline. */
export type Refund = { name: string; order: string; amount: number; currency: string; to: string; from: string; until: string; items: string[]; url: string };

export const sample: Refund = { name: "Mika", order: "2048", amount: 3900, currency: "EUR", to: "Visa ending 4242", from: "Wednesday", until: "Monday, 4 January", items: ["Linen apron"], url: "https://example.com/orders/2048" };

const refund = (data: Refund, t: Theme = theme): Email => {
  const price = money(data.amount, data.currency), subject = `${price} is on its way back to you`;
  const rows: [string, string][] = [["Going to", data.to], ["Order", data.order], ["For", data.items.join(", ")]];
  const body = table(
    `<tr><td style="padding:32px 28px 30px;background:${t.primary};border-radius:18px 18px 0 0">
${line(`${safe(data.name)}, we've sent back`, t.onPrimary)}
${space(6)}
${heading(price, t.onPrimary, 58)}
${space(22)}
${table(`<tr><td style="font:700 15px/1.4 ${font};color:${t.onPrimary};white-space:nowrap">Sent today</td><td align="right" style="font:700 15px/1.4 ${font};color:${t.onPrimary}">With you by ${safe(data.until)}</td></tr>
<tr><td colspan="2" style="padding-top:8px">${table(`<tr><td width="28%" height="8" style="height:8px;font-size:1px;line-height:8px;background:${t.onPrimary};border-radius:4px">&nbsp;</td><td style="border-bottom:2px dotted ${t.onPrimary};font-size:1px;line-height:1px">&nbsp;</td><td width="8" height="8" style="height:8px;font-size:1px;line-height:8px;background:${t.onPrimary};border-radius:4px">&nbsp;</td></tr>`)}</td></tr>`)}
</td></tr>
<tr><td style="padding:16px 28px 30px;background:${t.surface};border-radius:0 0 18px 18px">
${facts(rows, t)}
${space(20)}
${line("Your bank decides the exact day. It may show up as the original payment disappearing instead of as a new line.", t.muted, 16)}
${space(22)}
${button("See the order", data.url, t.primary, t.onPrimary)}
</td></tr>`,
  );
  const text = plain(`${data.name}, we've sent back ${price}. It should be with you by ${data.until}.`, rows.map((r) => r.join(": ")).join("\n"), "Your bank decides the exact day. It may show up as the original payment disappearing instead of as a new line.", `See the order: ${data.url}`);
  return { subject, html: page({ subject, peek: `With you by ${data.until}.`, body, theme: t }), text };
};

export default refund;
