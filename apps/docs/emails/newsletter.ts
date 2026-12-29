import { brand, button, font, heading, line, link, page, safe, space, table, theme, type Email, type Theme } from "./base";

/* A monthly letter: one big story, a few short ones, and an easy way out. Only send it to people who asked for it. */
export type Newsletter = {
  issue: number;
  month: string;
  lead: { title: string; about: string; url: string; action: string };
  stories: { title: string; about: string; url: string }[];
  signedBy: string;
  unsubscribeUrl: string;
};

export const sample: Newsletter = {
  issue: 14,
  month: "January",
  lead: {
    title: "We built a kiln out of a bread oven",
    about: "It took three weekends, one apology to the neighbours, and more bricks than we'd like to say. The first bowls came out on Sunday.",
    url: "https://example.com/letters/bread-oven",
    action: "See the bowls",
  },
  stories: [
    { title: "Saturday classes are back", about: "Eight wheels, eight seats, and tea at half past eleven.", url: "https://example.com/letters/saturdays" },
    { title: "The tomato mug returns", about: "You asked. We made ninety.", url: "https://example.com/letters/tomato-mug" },
    { title: "What we're reading", about: "A 1962 book about glazes, mostly for the drawings.", url: "https://example.com/letters/reading" },
  ],
  signedBy: "Ines and Tom",
  unsubscribeUrl: "https://example.com/letters/stop",
};

const newsletter = (data: Newsletter, t: Theme = theme): Email => {
  const subject = data.lead.title;
  const stories = data.stories
    .map(
      (s) => `<tr><td style="padding:18px 0;border-bottom:1px solid ${t.line}"><a href="${link(s.url)}" target="_blank" style="font:800 21px/1.2 ${font};letter-spacing:-0.4px;color:${t.text};text-decoration:underline">${safe(s.title)}</a>${space(4)}${line(safe(s.about), t.muted, 16)}</td></tr>`,
    )
    .join("");

  const body = table(
    `<tr><td style="padding:16px 28px;background:${t.primary};border-radius:18px 18px 0 0">
${table(`<tr><td style="font:700 16px/1.3 ${font};color:${t.onPrimary}">The ${safe(data.month)} letter</td><td align="right" style="font:700 16px/1.3 ${font};color:${t.onPrimary}">No. ${safe(data.issue)}</td></tr>`)}
</td></tr>
<tr><td style="padding:36px 28px 34px;background:${t.accent}">
${heading(safe(data.lead.title), t.onAccent, 46)}
${space(16)}
${line(safe(data.lead.about), t.onAccent, 18)}
${space(24)}
${button(safe(data.lead.action), data.lead.url, t.surface, t.text)}
</td></tr>
<tr><td style="padding:10px 28px 30px;background:${t.surface};border-radius:0 0 18px 18px">
${table(stories)}
${space(22)}
${line(`Until next month,<br><strong>${safe(data.signedBy)}</strong>`, t.text)}
</td></tr>`,
  );

  const text = [
    `The ${data.month} letter, no. ${data.issue}`,
    `${data.lead.title}\n${data.lead.about}\n${data.lead.url}`,
    ...data.stories.map((s) => `${s.title}\n${s.about}\n${s.url}`),
    `Until next month,\n${data.signedBy}`,
    `Stop these letters: ${data.unsubscribeUrl}`,
    `${brand.name}, ${brand.address}`,
  ].join("\n\n");

  const foot = `You asked for this letter. <a href="${link(data.unsubscribeUrl)}" target="_blank" style="color:${t.muted}">Stop getting it</a>.<br>`;
  return { subject, html: page({ subject, peek: data.lead.about, body, theme: t, foot }), text };
};

export default newsletter;
