import { brand, button, font, heading, line, link, page, safe, space, table, theme, type Email, type Theme } from "./base";

/* A booking, set like a page from a tear-off calendar. Dates come ready to show, in the visitor's own time zone. */
export type Booking = {
  name: string;
  what: string;
  weekday: string;
  day: string;
  month: string;
  time: string;
  length: string;
  who: string;
  where: string;
  bring?: string;
  /** A link to an .ics file or a calendar page. */
  calendarUrl: string;
  changeUrl: string;
  changeUntil: string;
};

export const sample: Booking = {
  name: "Mika",
  what: "Wheel throwing for beginners",
  weekday: "Saturday",
  day: "16",
  month: "January",
  time: "10:30",
  length: "2 hours",
  who: "Ines",
  where: "12 Quay Street, the blue door",
  bring: "Short nails and clothes you don't mind getting muddy.",
  calendarUrl: "https://example.com/bookings/77/calendar.ics",
  changeUrl: "https://example.com/bookings/77",
  changeUntil: "Friday at 10:30",
};

const booking = (data: Booking, t: Theme = theme): Email => {
  const subject = `Booked: ${data.what}, ${data.day} ${data.month}`;
  const fact = (label: string, value: string) =>
    `<tr><td width="84" valign="top" style="padding:10px 0;border-bottom:1px solid ${t.line};font:400 16px/1.4 ${font};color:${t.muted}">${label}</td><td style="padding:10px 0;border-bottom:1px solid ${t.line};font:400 16px/1.4 ${font};color:${t.text}">${safe(value)}</td></tr>`;

  const body = table(
    `<tr><td align="center" style="padding:14px 28px;background:${t.accent};border-radius:18px 18px 0 0;font:700 19px/1.2 ${font};color:${t.onAccent}">${safe(data.month)}</td></tr>
<tr><td align="center" style="padding:20px 28px 26px;background:${t.surface};border-bottom:4px dashed ${t.canvas}">
<p style="margin:0;font:800 150px/0.95 ${font};letter-spacing:-8px;color:${t.text}">${safe(data.day)}</p>
${line(`${safe(data.weekday)} at <strong>${safe(data.time)}</strong>`, t.text, 21)}
</td></tr>
<tr><td style="padding:26px 28px 30px;background:${t.surface};border-radius:0 0 18px 18px">
${line(`See you there, ${safe(data.name)}.`, t.muted)}
${space(4)}
${heading(safe(data.what), t.text, 30)}
${space(12)}
${table(fact("With", data.who) + fact("Where", data.where) + fact("Takes", data.length) + (data.bring ? fact("Bring", data.bring) : ""))}
${space(24)}
${button("Add to calendar", data.calendarUrl, t.primary, t.onPrimary)}
${space(18)}
${line(`Something came up? <a href="${link(data.changeUrl)}" target="_blank" style="color:${t.primary}">Move or cancel</a> until ${safe(data.changeUntil)}.`, t.text, 16)}
</td></tr>`,
  );

  const text = [
    `See you there, ${data.name}.`,
    `${data.what}\n${data.weekday} ${data.day} ${data.month} at ${data.time}`,
    [`With: ${data.who}`, `Where: ${data.where}`, `Takes: ${data.length}`, ...(data.bring ? [`Bring: ${data.bring}`] : [])].join("\n"),
    `Add to calendar: ${data.calendarUrl}`,
    `Move or cancel until ${data.changeUntil}: ${data.changeUrl}`,
    `${brand.name}, ${brand.address}`,
  ].join("\n\n");

  return { subject, html: page({ subject, peek: `${data.weekday} at ${data.time}, ${data.where}.`, body, theme: t }), text };
};

export default booking;
