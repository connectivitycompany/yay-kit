import { button, card, font, heading, line, page, plain, safe, space, table, theme, type Email, type Theme } from "./base";

/* A clean goodbye: what they keep, what stops, and no guilt. */
export type PlanCancelled = { name: string; plan: string; ends: string; keeps: string[]; stops: string[]; url: string };

export const sample: PlanCancelled = {
  name: "Mika",
  plan: "Studio",
  ends: "31 January",
  keeps: ["Your 4 projects, to view", "Downloads, any time", "Two active drawings"],
  stops: ["Editing older drawings", "Inviting people", "Version history"],
  url: "https://example.com/plans/resume",
};

const planCancelled = (data: PlanCancelled, t: Theme = theme): Email => {
  const subject = `Your ${data.plan} plan is cancelled`;
  const list = (title: string, items: string[], mark: string, color: string) =>
    `<td width="50%" valign="top" style="padding:18px 12px 4px 0"><p style="margin:0 0 6px;font:700 16px/1.3 ${font};color:${t.text}">${title}</p>${items.map((i) => `<p style="margin:0;padding:5px 0;font:400 16px/1.35 ${font};color:${t.text}"><span style="font-weight:800;color:${color}">${mark}</span>&nbsp; ${safe(i)}</p>`).join("")}</td>`;
  const body = card(
    `${heading("That's done", t.text, 38)}
${space(12)}
${line(`You won't be charged again, ${safe(data.name)}. The ${safe(data.plan)} plan keeps working until <strong>${safe(data.ends)}</strong>. After that you're on the free one.`, t.text)}
${space(18)}
${table(`<tr>${list("You keep", data.keeps, "&#10003;", t.primary)}${list("This stops", data.stops, "&#8211;", t.muted)}</tr>`, `border-top:1px solid ${t.line}`)}
${space(26)}
${button("Keep my plan after all", data.url, t.text, t.surface)}`,
    t,
  );
  const text = plain(`That's done, ${data.name}. You won't be charged again.`, `The ${data.plan} plan keeps working until ${data.ends}. After that you're on the free one.`, `You keep:\n${data.keeps.map((i) => `- ${i}`).join("\n")}`, `This stops:\n${data.stops.map((i) => `- ${i}`).join("\n")}`, `Changed your mind? Resume: ${data.url}`);
  return { subject, html: page({ subject, peek: `It works until ${data.ends}. No more charges.`, body, theme: t, foot: "Want to tell us why? Just reply, a person reads it.<br>" }), text };
};

export default planCancelled;
