import { brand, button, font, heading, line, page, safe, space, table, theme, type Email, type Theme } from "./base";

/* The first email. One big hello and the three things worth doing first. */
export type Welcome = { name: string; url: string; steps: { title: string; about: string }[] };

export const sample: Welcome = {
  name: "Mika",
  url: "https://example.com/start",
  steps: [
    { title: "Name your first project", about: "You can change it later." },
    { title: "Add a photo of the place", about: "Even a blurry one helps people find it." },
    { title: "Ask someone to join", about: "It's more fun with two." },
  ],
};

const welcome = (data: Welcome, t: Theme = theme): Email => {
  const subject = `Welcome to ${brand.name}`;
  const steps = data.steps
    .map(
      (s, i) => `<tr><td width="58" valign="top" style="padding:14px 0;border-bottom:1px solid ${t.line};font:800 40px/0.9 ${font};letter-spacing:-2px;color:${t.primary}">${i + 1}</td>
<td style="padding:14px 0;border-bottom:1px solid ${t.line}">${line(`<strong>${safe(s.title)}</strong>`, t.text)}${line(safe(s.about), t.muted, 15)}</td></tr>`,
    )
    .join("");

  const body = table(
    `<tr><td style="padding:44px 28px 40px;background:${t.accent};border-radius:18px 18px 0 0">${heading(`Hello,<br>${safe(data.name)}.`, t.onAccent, 68)}</td></tr>
<tr><td style="padding:24px 28px 30px;background:${t.surface};border-radius:0 0 18px 18px">
${line("Your account is ready. Here's a good way to begin.", t.text)}
${space(10)}
${table(steps)}
${space(24)}
${button("Start with step 1", data.url, t.primary, t.onPrimary)}
</td></tr>`,
  );

  const text = [
    `Hello, ${data.name}.`,
    "Your account is ready. Here's a good way to begin.",
    data.steps.map((s, i) => `${i + 1}. ${s.title}. ${s.about}`).join("\n"),
    `Start with step 1: ${data.url}`,
    `${brand.name}, ${brand.address}`,
  ].join("\n\n");

  return { subject, html: page({ subject, peek: "Your account is ready. Three small things to do first.", body, theme: t }), text };
};

export default welcome;
