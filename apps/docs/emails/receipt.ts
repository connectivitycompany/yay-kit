import { brand, button, font, heading, line, page, safe, space, table, theme, type Email, type Theme } from "./base";

/* A receipt with a perforated edge. Prices are in cents, so nothing gets rounded wrong. */
export type Receipt = {
  name: string;
  order: string;
  date: string;
  currency: string;
  items: { name: string; count: number; price: number }[];
  delivery: number;
  paidWith: string;
  url: string;
};

export const sample: Receipt = {
  name: "Mika",
  order: "2048",
  date: "27 December 2026",
  currency: "EUR",
  items: [
    { name: "Enamel mug, tomato", count: 2, price: 1400 },
    { name: "Linen apron", count: 1, price: 3900 },
    { name: "Harbour print, A3", count: 1, price: 2200 },
  ],
  delivery: 500,
  paidWith: "Card ending 4242",
  url: "https://example.com/orders/2048",
};

const receipt = (data: Receipt, t: Theme = theme): Email => {
  const money = (cents: number) => new Intl.NumberFormat("en", { style: "currency", currency: data.currency }).format(cents / 100);
  const total = data.items.reduce((sum, i) => sum + i.price * i.count, 0) + data.delivery;
  const subject = `Your receipt for order ${data.order}`;
  const row = (left: string, right: string, color = t.text) =>
    `<tr><td style="padding:11px 0;border-bottom:1px solid ${t.line};font:400 16px/1.4 ${font};color:${color}">${left}</td><td align="right" style="padding:11px 0 11px 12px;border-bottom:1px solid ${t.line};font:400 16px/1.4 ${font};color:${color};white-space:nowrap">${right}</td></tr>`;

  const body =
    table(`<tr><td style="padding:30px 28px 26px;background:${t.primary};border-radius:18px 18px 0 0">${line(`Thanks, ${safe(data.name)}. You paid`, t.onPrimary)}${space(6)}${heading(money(total), t.onPrimary, 56)}</td></tr>`) +
    table(
      `<tr><td style="padding:22px 28px 28px;background:${t.surface};border-top:4px dotted ${t.canvas};border-radius:0 0 18px 18px">
${line(`Order ${safe(data.order)}, ${safe(data.date)}`, t.muted, 15)}
${space(8)}
${table(data.items.map((i) => row(`${safe(i.name)}${i.count > 1 ? ` <span style="color:${t.muted}">× ${safe(i.count)}</span>` : ""}`, money(i.price * i.count))).join("") + row("Delivery", data.delivery ? money(data.delivery) : "Free", t.muted))}
${space(16)}
${line(safe(data.paidWith), t.muted, 15)}
${space(22)}
${button("See your order", data.url, t.primary, t.onPrimary)}
</td></tr>`,
    );

  const text = [
    `Thanks, ${data.name}. You paid ${money(total)}.`,
    `Order ${data.order}, ${data.date}`,
    [...data.items.map((i) => `${i.name}${i.count > 1 ? ` x ${i.count}` : ""}: ${money(i.price * i.count)}`), `Delivery: ${data.delivery ? money(data.delivery) : "Free"}`].join("\n"),
    data.paidWith,
    `See your order: ${data.url}`,
    `${brand.name}, ${brand.address}`,
  ].join("\n\n");

  return { subject, html: page({ subject, peek: `${money(total)}, ${data.paidWith}`, body, theme: t }), text };
};

export default receipt;
