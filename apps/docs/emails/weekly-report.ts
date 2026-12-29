import { button, card, font, heading, line, page, plain, safe, space, table, textLink, theme, type Email, type Theme } from "./base";

/* The chart is made of table cells, so it shows even where pictures are blocked. Every bar has its number. */
export type WeeklyReport = {
  team: string;
  week: string;
  /** One sentence that says what the numbers mean. */
  summary: string;
  chart: { title: string; days: { day: string; value: number }[] };
  figures: { name: string; value: string; change: string }[];
  url: string;
  settingsUrl: string;
};

export const sample: WeeklyReport = {
  team: "Night Ferry",
  week: "21 to 27 December",
  summary: "Bookings doubled on Saturday, right after the newsletter went out.",
  chart: { title: "Bookings per day", days: [{ day: "Mon", value: 12 }, { day: "Tue", value: 15 }, { day: "Wed", value: 9 }, { day: "Thu", value: 14 }, { day: "Fri", value: 21 }, { day: "Sat", value: 43 }, { day: "Sun", value: 28 }] },
  figures: [{ name: "Bookings", value: "142", change: "38% more than last week" }, { name: "Income", value: "€6,390", change: "31% more than last week" }, { name: "No-shows", value: "4", change: "2 fewer than last week" }],
  url: "https://example.com/reports/52",
  settingsUrl: "https://example.com/settings/reports",
};

const weeklyReport = (data: WeeklyReport, t: Theme = theme): Email => {
  const subject = `${data.team}, ${data.week}`;
  const most = Math.max(1, ...data.chart.days.map((d) => d.value));
  const bars = data.chart.days
    .map((d) => {
      const tall = Math.max(3, Math.round((d.value / most) * 120)), best = d.value === most;
      return `<td width="${Math.floor(100 / data.chart.days.length)}%" valign="bottom" align="center" style="padding:0 3px"><p style="margin:0 0 5px;font:${best ? 800 : 400} 15px/1 ${font};color:${t.text}">${safe(d.value)}</p><div style="height:${tall}px;line-height:${tall}px;font-size:1px;border-radius:5px 5px 0 0;background:${best ? t.primary : t.line}">&nbsp;</div></td>`;
    })
    .join("");
  const days = data.chart.days.map((d) => `<td align="center" style="padding-top:7px;border-top:2px solid ${t.text};font:400 14px/1.2 ${font};color:${t.muted}">${safe(d.day)}</td>`).join("");
  const figures = data.figures
    .map((f) => `<tr><td style="padding:14px 0;border-bottom:1px solid ${t.line}">${line(safe(f.name), t.text)}${line(safe(f.change), t.muted, 15)}</td><td align="right" style="padding:14px 0 14px 12px;border-bottom:1px solid ${t.line};font:800 28px/1 ${font};letter-spacing:-0.8px;color:${t.text};white-space:nowrap">${safe(f.value)}</td></tr>`)
    .join("");
  const body = card(
    `${line(safe(data.week), t.muted)}
${space(6)}
${heading(safe(data.summary), t.text, 30)}
${space(28)}
${line(`<strong>${safe(data.chart.title)}</strong>`, t.text, 16)}
${space(12)}
${table(`<tr>${bars}</tr><tr>${days}</tr>`)}
${space(20)}
${table(figures)}
${space(26)}
${button("Open the full report", data.url, t.primary, t.onPrimary)}
${space(16)}
${textLink("Change how often this comes", data.settingsUrl, t.text)}`,
    t,
  );
  const text = plain(`${data.team}, ${data.week}`, data.summary, `${data.chart.title}\n${data.chart.days.map((d) => `${d.day}: ${d.value}`).join("\n")}`, data.figures.map((f) => `${f.name}: ${f.value} (${f.change})`).join("\n"), `Open the full report: ${data.url}`, `Change how often this comes: ${data.settingsUrl}`);
  return { subject, html: page({ subject, peek: data.summary, body, theme: t }), text };
};

export default weeklyReport;
