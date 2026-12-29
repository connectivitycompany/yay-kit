import { brand, button, card, font, heading, line, link, page, plain, safe, space, theme, type Email, type Theme } from "./base";

/* The address is shown in full, so a typo is easy to spot before anyone clicks. */
export type ConfirmEmail = { name: string; address: string; hours: number; url: string };

export const sample: ConfirmEmail = { name: "Mika", address: "mika@example.com", hours: 24, url: "https://example.com/confirm?code=p4Vn8sLq" };

const confirmEmail = (data: ConfirmEmail, t: Theme = theme): Email => {
  const subject = `Confirm your email for ${brand.name}`;
  const body = card(
    `${heading("Is this your address?", t.text, 38)}
${space(20)}
<p style="margin:0;padding:18px 20px;border:2px solid ${t.line};border-radius:12px;font:700 20px/1.3 ${font};color:${t.text};word-break:break-all">${safe(data.address)}</p>
${space(20)}
${line(`Hello ${safe(data.name)}. Confirm it and your account is ready. We'll send receipts and password links here, so it's worth a second look.`, t.text)}
${space(24)}
${button("Yes, confirm it", data.url, t.primary, t.onPrimary)}
${space(24)}
${line(`The button works for ${safe(data.hours)} hours. If it doesn't open, copy this address:`, t.muted, 15)}
<p style="margin:0;font:400 15px/1.5 ${font};word-break:break-all"><a href="${link(data.url)}" style="color:${t.primary}">${link(data.url)}</a></p>`,
    t,
  );
  const text = plain(`Is this your address? ${data.address}`, `Hello ${data.name}. Confirm it and your account is ready.`, `Confirm it (works for ${data.hours} hours): ${data.url}`, "Didn't sign up? Ignore this email and nothing happens.");
  return { subject, html: page({ subject, peek: "One click and your account is ready.", body, theme: t, foot: "Didn't sign up? Ignore this email and nothing happens.<br>" }), text };
};

export default confirmEmail;
