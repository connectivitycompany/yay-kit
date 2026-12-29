import { button, font, heading, line, page, plain, safe, space, table, textLink, theme, type Email, type Theme } from "./base";

/* An event as a printed programme: the title on the cover, the running order inside. */
export type EventInvite = { title: string; about: string; date: string; place: string; programme: { time: string; what: string; who: string }[]; seats: number; replyBy: string; url: string; noUrl: string };

export const sample: EventInvite = {
  title: "An evening about signs",
  about: "Three short talks on lettering in the harbour, then soup.",
  date: "Thursday 21 January, 18:30",
  place: "Harbour Studio, 12 Quay Street",
  programme: [
    { time: "18:30", what: "Doors, coats, drinks", who: "" },
    { time: "19:00", what: "Painting a ship's name", who: "Ines Duarte" },
    { time: "19:30", what: "What wayfinding forgets", who: "Tom Okafor" },
    { time: "20:00", what: "A sign that lasted 90 years", who: "Lena Brandt" },
    { time: "20:30", what: "Soup", who: "" },
  ],
  seats: 40,
  replyBy: "14 January",
  url: "https://example.com/evenings/signs",
  noUrl: "https://example.com/evenings/signs/no",
};

const event = (data: EventInvite, t: Theme = theme): Email => {
  const subject = `You're invited: ${data.title}`;
  const rows = data.programme
    .map((p) => `<tr><td width="76" valign="top" style="padding:13px 0;border-bottom:1px solid ${t.line};font:700 17px/1.4 ${font};color:${t.primary}">${safe(p.time)}</td><td style="padding:13px 0;border-bottom:1px solid ${t.line}">${line(`<strong>${safe(p.what)}</strong>`, t.text)}${p.who ? line(safe(p.who), t.muted, 16) : ""}</td></tr>`)
    .join("");
  const body = table(
    `<tr><td style="padding:40px 28px 36px;background:${t.text};border-radius:18px 18px 0 0">
${heading(safe(data.title), t.surface, 52)}
${space(16)}
${line(safe(data.about), t.surface, 18)}
${space(30)}
${line(`<strong>${safe(data.date)}</strong><br>${safe(data.place)}`, t.surface)}
</td></tr>
<tr><td style="padding:14px 28px 32px;background:${t.surface};border-radius:0 0 18px 18px">
${table(rows)}
${space(20)}
${line(`There are ${safe(data.seats)} seats. Let us know by ${safe(data.replyBy)}, so we buy enough bread.`, t.text)}
${space(22)}
${button("Save me a seat", data.url, t.primary, t.onPrimary)}
${space(16)}
${textLink("I can't make it", data.noUrl, t.text)}
</td></tr>`,
  );
  const text = plain(`You're invited: ${data.title}`, data.about, `${data.date}\n${data.place}`, data.programme.map((p) => `${p.time}  ${p.what}${p.who ? `, ${p.who}` : ""}`).join("\n"), `Save me a seat (by ${data.replyBy}): ${data.url}`, `I can't make it: ${data.noUrl}`);
  return { subject, html: page({ subject, peek: `${data.date}. ${data.about}`, body, theme: t }), text };
};

export default event;
