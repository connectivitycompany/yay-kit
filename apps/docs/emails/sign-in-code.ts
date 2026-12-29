import { brand, font, heading, line, page, safe, space, table, theme, type Email, type Theme } from "./base";

/* A code to type in. It's also in the subject, so people can read it without opening the email. */
export type SignInCode = { code: string; minutes: number; device: string; place: string };

export const sample: SignInCode = { code: "482913", minutes: 10, device: "Safari on iPhone", place: "Rotterdam" };

const signInCode = (data: SignInCode, t: Theme = theme): Email => {
  const subject = `${data.code} is your sign-in code`;
  const half = Math.ceil(data.code.length / 2);
  // one piece of text, so it copies as a whole; the gap in the middle is only padding
  const code = `<p style="margin:0;font:800 48px/1 ${font};letter-spacing:3px;color:${t.onAccent}"><span style="padding-right:12px">${safe(data.code.slice(0, half))}</span>${safe(data.code.slice(half))}</p>`;

  const body = table(
    `<tr><td style="padding:34px 28px 28px;background:${t.surface};border-radius:18px 18px 0 0">
${heading("Your sign-in code", t.text, 38)}
${space(12)}
${line(`Type it where you're signing in. It works once, for the next ${safe(data.minutes)} minutes.`, t.text)}
</td></tr>
<tr><td style="padding:34px 28px 32px;background:${t.accent};border-radius:0 0 18px 18px">${code}</td></tr>
<tr><td style="padding:12px 0 0"></td></tr>
<tr><td style="padding:20px 28px;border:2px solid ${t.line};border-radius:18px">
${line(`Asked for from ${safe(data.device)}, near ${safe(data.place)}.`, t.muted, 16)}
${space(6)}
${line(`<strong>Wasn't you?</strong> Don't share the code with anyone, even if they say they work here. Without it, nobody gets in.`, t.text, 16)}
</td></tr>`,
  );

  const text = [
    `Your sign-in code: ${data.code}`,
    `It works once, for the next ${data.minutes} minutes.`,
    `Asked for from ${data.device}, near ${data.place}.`,
    "Wasn't you? Don't share the code with anyone, even if they say they work here. Without it, nobody gets in.",
    `${brand.name}, ${brand.address}`,
  ].join("\n\n");

  return { subject, html: page({ subject, peek: `It works for ${data.minutes} minutes.`, body, theme: t }), text };
};

export default signInCode;
