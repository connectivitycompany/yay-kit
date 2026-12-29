import { brand, button, font, line, money, page, plain, safe, space, table, theme, type Email, type Theme } from "./base";

/* Set like the paper kind, because accounts departments forward and print it. */
export type Invoice = {
  number: string;
  issued: string;
  due: string;
  to: string[];
  currency: string;
  items: { name: string; count: number; price: number }[];
  /** Tax in percent. */
  tax: number;
  bank: { account: string; reference: string };
  url: string;
};

export const sample: Invoice = {
  number: "2026-0148",
  issued: "28 December 2026",
  due: "27 January 2027",
  to: ["Night Ferry B.V.", "Maashaven 40, Rotterdam", "VAT NL000000000B00"],
  currency: "EUR",
  items: [
    { name: "Identity design, final stage", count: 1, price: 240000 },
    { name: "Signage drawings", count: 6, price: 18500 },
    { name: "Print supervision, per day", count: 2, price: 52000 },
  ],
  tax: 21,
  bank: { account: "NL00 BANK 0000 0000 00", reference: "2026-0148" },
  url: "https://example.com/invoices/2026-0148",
};

const invoice = (data: Invoice, t: Theme = theme): Email => {
  const cash = (cents: number) => money(cents, data.currency);
  const net = data.items.reduce((sum, i) => sum + i.count * i.price, 0), tax = Math.round((net * data.tax) / 100), total = net + tax;
  const subject = `Invoice ${data.number} from ${brand.name}, due ${data.due}`;
  const small = `font:400 14px/1.5 ${font};color:${t.muted}`, cell = `padding:12px 0;border-bottom:1px solid ${t.line};font:400 16px/1.4 ${font};color:${t.text}`;
  const sum = (name: string, value: string, strong = false) =>
    `<tr><td style="padding:${strong ? "14px 0 0" : "10px 0 0"};font:${strong ? 800 : 400} ${strong ? 20 : 16}px/1.3 ${font};color:${strong ? t.text : t.muted}">${name}</td><td align="right" style="padding:${strong ? "14px 0 0" : "10px 0 0"};font:${strong ? 800 : 400} ${strong ? 20 : 16}px/1.3 ${font};color:${t.text};white-space:nowrap">${value}</td></tr>`;

  const body = table(
    `<tr><td style="padding:32px 28px;background:${t.surface};border-radius:18px">
${table(`<tr><td valign="top" style="font:800 30px/1 ${font};letter-spacing:-1px;color:${t.text}">Invoice</td><td align="right" valign="top" style="font:700 16px/1.4 ${font};color:${t.text}">${safe(data.number)}</td></tr>`)}
${space(26)}
${table(`<tr><td width="50%" valign="top" style="padding-right:12px;${small}">For<br><span style="color:${t.text}">${data.to.map(safe).join("<br>")}</span></td><td valign="top" style="${small}">Sent<br><span style="color:${t.text}">${safe(data.issued)}</span><br>Due<br><strong style="color:${t.text}">${safe(data.due)}</strong></td></tr>`)}
${space(26)}
${table(data.items.map((i) => `<tr><td style="${cell}">${safe(i.name)}<br><span style="${small}">${safe(i.count)} × ${cash(i.price)}</span></td><td align="right" valign="top" style="${cell};padding-left:12px;white-space:nowrap">${cash(i.count * i.price)}</td></tr>`).join(""), `border-top:2px solid ${t.text}`)}
${table(sum("Before tax", cash(net)) + sum(`VAT ${safe(data.tax)}%`, cash(tax)) + sum("To pay", cash(total), true))}
${space(28)}
${button(`Pay ${cash(total)}`, data.url, t.primary, t.onPrimary)}
${space(24)}
${line(`Or by bank transfer to<br><strong style="color:${t.text}">${safe(data.bank.account)}</strong><br>with reference <strong style="color:${t.text}">${safe(data.bank.reference)}</strong>`, t.muted, 16)}
</td></tr>`,
  );
  const text = plain(
    `Invoice ${data.number}\nSent ${data.issued}, due ${data.due}`,
    `For:\n${data.to.join("\n")}`,
    data.items.map((i) => `${i.name}, ${i.count} x ${cash(i.price)}: ${cash(i.count * i.price)}`).join("\n"),
    `Before tax: ${cash(net)}\nVAT ${data.tax}%: ${cash(tax)}\nTo pay: ${cash(total)}`,
    `Pay online: ${data.url}`,
    `Or by bank transfer to ${data.bank.account} with reference ${data.bank.reference}`,
  );
  return { subject, html: page({ subject, peek: `${cash(total)}, due ${data.due}.`, body, theme: t }), text };
};

export default invoice;
