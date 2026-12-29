import { brand, button, font, heading, line, link, page, safe, space, table, theme, type Email, type Theme } from "./base";

/* One button, how long it works, and what to do if it wasn't you. Make the link work once only. */
export type PasswordReset = { url: string; minutes: number; device: string };

export const sample: PasswordReset = { url: "https://example.com/reset?code=k7Qm2xR9", minutes: 30, device: "Firefox on Windows" };

const passwordReset = (data: PasswordReset, t: Theme = theme): Email => {
  const subject = "Choose a new password";
  const body = table(
    `<tr><td style="padding:34px 28px 32px;background:${t.surface};border-radius:18px">
${heading("Choose a new password", t.text, 38)}
${space(14)}
${line(`Someone asked for this from ${safe(data.device)}. If it was you, the button works for the next ${safe(data.minutes)} minutes.`, t.text)}
${space(24)}
${button("Choose a password", data.url, t.primary, t.onPrimary)}
${space(26)}
${line(`Button not working? Copy this address:`, t.muted, 15)}
<p style="margin:0;font:400 15px/1.5 ${font};word-break:break-all"><a href="${link(data.url)}" style="color:${t.primary}">${link(data.url)}</a></p>
</td></tr>
<tr><td style="padding:12px 0 0"></td></tr>
<tr><td style="padding:20px 28px;border:2px solid ${t.line};border-radius:18px">
${line(`<strong>Wasn't you?</strong> Ignore this email. Your password stays the same, and nobody can use the link without your inbox.`, t.text, 16)}
</td></tr>`,
  );

  const text = [
    "Choose a new password",
    `Someone asked for this from ${data.device}. If it was you, this link works for the next ${data.minutes} minutes:`,
    data.url,
    "Wasn't you? Ignore this email. Your password stays the same, and nobody can use the link without your inbox.",
    `${brand.name}, ${brand.address}`,
  ].join("\n\n");

  return { subject, html: page({ subject, peek: `The link works for ${data.minutes} minutes.`, body, theme: t }), text };
};

export default passwordReset;
