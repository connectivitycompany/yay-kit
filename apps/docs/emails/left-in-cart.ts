import { button, card, font, heading, line, money, page, plain, safe, space, table, theme, type Email, type Theme } from "./base";

/* One friendly reminder. Only send it to people who agreed to get offers, and only once. */
export type LeftInCart = {
  name: string;
  currency: string;
  /** `image` is a square picture on your own server. Without one, a plain tile is shown. */
  items: { name: string; about: string; price: number; image?: string }[];
  note: string;
  url: string;
  unsubscribeUrl: string;
};

export const sample: LeftInCart = {
  name: "Mika",
  currency: "EUR",
  items: [
    { name: "Stoneware bowl", about: "Large, oat", price: 3400 },
    { name: "Salt spoon", about: "Olive wood", price: 900 },
  ],
  note: "The bowls are thrown by hand, about twelve a week. We can't hold one, but there are some left today.",
  url: "https://example.com/cart",
  unsubscribeUrl: "https://example.com/emails/stop",
};

const leftInCart = (data: LeftInCart, t: Theme = theme): Email => {
  const cash = (cents: number) => money(cents, data.currency), first = data.items[0]!, more = data.items.length - 1;
  const subject = `${first.name}${more ? ` and ${more} more` : ""}, still in your cart`;
  const total = data.items.reduce((sum, i) => sum + i.price, 0);
  const tiles = [[t.accent, t.onAccent], [t.primary, t.onPrimary]] as const;
  const rows = data.items
    .map((i, n) => {
      const [back, front] = tiles[n % 2]!;
      const picture = i.image
        ? `<img src="${safe(i.image)}" width="84" height="84" alt="" style="display:block;border-radius:12px">`
        : `<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td width="84" height="84" align="center" style="background:${back};border-radius:12px;font:800 36px/1 ${font};color:${front}">${safe(i.name.slice(0, 1))}</td></tr></table>`;
      return `<tr><td width="100" style="padding:12px 0">${picture}</td><td style="padding:12px 0">${line(`<strong>${safe(i.name)}</strong>`, t.text, 18)}${line(safe(i.about), t.muted, 16)}</td><td align="right" style="padding:12px 0 12px 12px;font:600 17px/1.4 ${font};color:${t.text};white-space:nowrap">${cash(i.price)}</td></tr>`;
    })
    .join("");
  const body = card(
    `${heading("You left something behind", t.text, 36)}
${space(16)}
${table(rows, `border-top:1px solid ${t.line};border-bottom:1px solid ${t.line}`)}
${space(18)}
${line(`Hello ${safe(data.name)}. ${safe(data.note)}`, t.text)}
${space(24)}
${button(`Back to my cart, ${cash(total)}`, data.url, t.primary, t.onPrimary)}`,
    t,
  );
  const text = plain("You left something behind.", data.items.map((i) => `${i.name}, ${i.about}: ${cash(i.price)}`).join("\n"), `Hello ${data.name}. ${data.note}`, `Back to your cart: ${data.url}`, `No more reminders: ${data.unsubscribeUrl}`);
  return { subject, html: page({ subject, peek: data.note, body, theme: t, foot: `This is the only reminder. <a href="${safe(data.unsubscribeUrl)}" target="_blank" style="color:${t.muted}">No more like this</a>.<br>` }), text };
};

export default leftInCart;
