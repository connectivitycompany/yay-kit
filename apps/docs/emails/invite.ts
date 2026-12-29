import { brand, button, font, heading, line, page, safe, space, table, theme, type Email, type Theme } from "./base";

/* An invitation as a ticket: who asked you on one side, the place on the stub. */
export type Invite = { from: string; team: string; role: string; members: number; note?: string; until: string; url: string };

export const sample: Invite = {
  from: "Ines",
  team: "Night Ferry",
  role: "Editor",
  members: 5,
  note: "We need someone who can spell “manoeuvre”.",
  until: "10 January",
  url: "https://example.com/join/night-ferry",
};

const invite = (data: Invite, t: Theme = theme): Email => {
  const subject = `${data.from} invited you to ${data.team}`;
  const stub = (label: string, value: string | number) =>
    `<td valign="top" style="padding:0 10px 0 0">${line(label, t.onAccent, 14)}<p style="margin:0;font:800 21px/1.2 ${font};color:${t.onAccent}">${safe(value)}</p></td>`;

  const body = table(
    `<tr><td style="padding:36px 28px 30px;background:${t.surface};border-radius:18px 18px 0 0">
${line(`${safe(data.from)} saved you a seat in`, t.muted)}
${space(4)}
${heading(safe(data.team), t.text, 54)}
${data.note ? `${space(18)}${line(safe(data.note), t.text, 19)}` : ""}
${space(26)}
${button("Take the seat", data.url, t.primary, t.onPrimary)}
</td></tr>
<tr><td style="padding:22px 28px 24px;background:${t.accent};border-top:4px dashed ${t.canvas};border-radius:0 0 18px 18px">
${table(`<tr>${stub("Your role", data.role)}${stub("Already in", `${data.members} ${data.members === 1 ? "person" : "people"}`)}${stub("Open until", data.until)}</tr>`)}
</td></tr>`,
  );

  const text = [
    `${data.from} saved you a seat in ${data.team}.`,
    ...(data.note ? [data.note] : []),
    `Your role: ${data.role}\nAlready in: ${data.members} ${data.members === 1 ? "person" : "people"}\nOpen until: ${data.until}`,
    `Take the seat: ${data.url}`,
    `${brand.name}, ${brand.address}`,
  ].join("\n\n");

  return { subject, html: page({ subject, peek: data.note ?? `Join as ${data.role} by ${data.until}.`, body, theme: t, foot: `Don't know ${safe(data.from)}? You can ignore this.<br>` }), text };
};

export default invite;
