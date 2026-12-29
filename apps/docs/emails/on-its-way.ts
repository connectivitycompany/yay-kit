import { brand, button, font, heading, line, page, safe, space, table, theme, type Email, type Theme } from "./base";

/* The parcel email. The day it arrives is the headline, and the track shows how far it got. */
export type OnItsWay = {
  name: string;
  order: string;
  arrives: string;
  /** Every stop, in order. `at` is how many of them are done. */
  stops: string[];
  at: number;
  carrier: string;
  tracking: string;
  to: string;
  items: { name: string; count: number }[];
  url: string;
};

export const sample: OnItsWay = {
  name: "Mika",
  order: "2048",
  arrives: "Wednesday, 30 December",
  stops: ["Packed", "Collected", "On the van", "At your door"],
  at: 2,
  carrier: "Quayside Post",
  tracking: "QP 4471 0923 NL",
  to: "Mika Laine, 8 Harbour Lane, Rotterdam",
  items: [
    { name: "Enamel mug, tomato", count: 2 },
    { name: "Linen apron", count: 1 },
    { name: "Harbour print, A3", count: 1 },
  ],
  url: "https://example.com/orders/2048/track",
};

const onItsWay = (data: OnItsWay, t: Theme = theme): Email => {
  const subject = `Order ${data.order} is on its way`;
  const width = `${Math.floor(100 / data.stops.length)}%`;
  const track = data.stops
    .map((stop, i) => {
      const done = i < data.at;
      return `<td width="${width}" valign="top" style="padding:0 4px 0 0"><div style="height:8px;line-height:8px;font-size:1px;border-radius:4px;background:${done ? t.onPrimary : t.primary};border:2px solid ${t.onPrimary}">&nbsp;</div>
<p style="margin:8px 0 0;font:${done ? 700 : 400} 13px/1.3 ${font};color:${t.onPrimary}">${done ? "&#10003;" : "&nbsp;"}<br>${safe(stop)}</p></td>`;
    })
    .join("");
  const fact = (label: string, value: string) => `${line(label, t.muted, 15)}${line(safe(value), t.text)}${space(14)}`;

  const body = table(
    `<tr><td style="padding:30px 28px 28px;background:${t.primary};border-radius:18px 18px 0 0">
${line(`${safe(data.name)}, your parcel arrives`, t.onPrimary)}
${space(6)}
${heading(safe(data.arrives), t.onPrimary, 36)}
${space(26)}
${table(`<tr>${track}</tr>`)}
</td></tr>
<tr><td style="padding:26px 28px 30px;background:${t.surface};border-radius:0 0 18px 18px">
${fact("Going to", data.to)}
${fact(`${safe(data.carrier)} number`, data.tracking)}
${line("In the box", t.muted, 15)}
${data.items.map((i) => line(`${safe(i.count)} × ${safe(i.name)}`, t.text)).join("")}
${space(24)}
${button("Follow the parcel", data.url, t.primary, t.onPrimary)}
</td></tr>`,
  );

  const text = [
    `${data.name}, your parcel arrives ${data.arrives}.`,
    data.stops.map((s, i) => `${i < data.at ? "[x]" : "[ ]"} ${s}`).join("\n"),
    `Going to: ${data.to}\n${data.carrier} number: ${data.tracking}`,
    `In the box:\n${data.items.map((i) => `${i.count} x ${i.name}`).join("\n")}`,
    `Follow the parcel: ${data.url}`,
    `${brand.name}, ${brand.address}`,
  ].join("\n\n");

  return { subject, html: page({ subject, peek: `Arrives ${data.arrives}.`, body, theme: t }), text };
};

export default onItsWay;
