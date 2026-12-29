import { card, font, heading, line, link, page, plain, safe, space, table, theme, type Email, type Theme } from "./base";

/* One question, answered with one tap. Each number is a link that already carries the score. */
export type HowDidItGo = { name: string; about: string; from: string; low: string; high: string; /** The score is added to the end. */ url: string; unsubscribeUrl: string };

export const sample: HowDidItGo = {
  name: "Mika",
  about: "your pottery class on Saturday",
  from: "Ines",
  low: "Not for me",
  high: "Loved it",
  url: "https://example.com/rate/77?score=",
  unsubscribeUrl: "https://example.com/emails/stop",
};

const howDidItGo = (data: HowDidItGo, t: Theme = theme): Email => {
  const subject = `How was ${data.about}?`, scores = [1, 2, 3, 4, 5];
  const boxes = scores
    .map((n) => `<td width="20%" style="padding:0 3px"><a href="${link(data.url + n)}" target="_blank" aria-label="${n} out of 5" style="display:block;padding:20px 0;border:2px solid ${t.primary};border-radius:12px;background:${n === 5 ? t.primary : t.surface};text-align:center;text-decoration:none;font:800 26px/1 ${font};color:${n === 5 ? t.onPrimary : t.primary}">${n}</a></td>`)
    .join("");
  const body = card(
    `${line(`Hello ${safe(data.name)},`, t.muted)}
${space(4)}
${heading(`How was ${safe(data.about)}?`, t.text, 38)}
${space(26)}
${table(`<tr>${boxes}</tr>`)}
${table(`<tr><td style="padding:10px 3px 0;font:400 15px/1.4 ${font};color:${t.muted}">${safe(data.low)}</td><td align="right" style="padding:10px 3px 0;font:400 15px/1.4 ${font};color:${t.muted}">${safe(data.high)}</td></tr>`)}
${space(24)}
${line(`One tap is enough. If you'd like to say more, there's room on the next page, or just reply. I read them all.`, t.text)}
${space(14)}
${line(`<strong>${safe(data.from)}</strong>`, t.text)}`,
    t,
  );
  const text = plain(`Hello ${data.name}, how was ${data.about}?`, scores.map((n) => `${n}${n === 1 ? ` (${data.low})` : n === 5 ? ` (${data.high})` : ""}: ${data.url}${n}`).join("\n"), "Or just reply. I read them all.", data.from, `No more questions like this: ${data.unsubscribeUrl}`);
  return { subject, html: page({ subject, peek: "One tap is enough.", body, theme: t, foot: `<a href="${link(data.unsubscribeUrl)}" target="_blank" style="color:${t.muted}">No more questions like this</a>.<br>` }), text };
};

export default howDidItGo;
