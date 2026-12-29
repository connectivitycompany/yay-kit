import { brand, button, card, font, heading, line, link, page, plain, safe, space, table, theme, type Email, type Theme } from "./base";

/* Release notes people can finish. One headline change, then a short list. */
export type ProductUpdate = { version: string; title: string; about: string; url: string; changes: { kind: "New" | "Better" | "Fixed"; what: string }[]; allUrl: string; unsubscribeUrl: string };

export const sample: ProductUpdate = {
  version: "3.2",
  title: "Drawings now open twice as fast",
  about: "We rebuilt how large files load. A 200-page set that took nine seconds now takes four, and you can start drawing before the rest arrives.",
  url: "https://example.com/changelog/3-2",
  changes: [
    { kind: "New", what: "Share a single page, not the whole set" },
    { kind: "New", what: "Dark paper for late evenings" },
    { kind: "Better", what: "Snapping works at every zoom level" },
    { kind: "Fixed", what: "Exports no longer lose thin lines" },
  ],
  allUrl: "https://example.com/changelog",
  unsubscribeUrl: "https://example.com/emails/stop",
};

const productUpdate = (data: ProductUpdate, t: Theme = theme): Email => {
  const subject = `${data.title}, and ${data.changes.length} more changes`;
  const look = { New: [t.primary, t.onPrimary], Better: [t.accent, t.onAccent], Fixed: [t.canvas, t.text] } as const;
  const rows = data.changes
    .map(({ kind, what }) => `<tr><td width="82" valign="top" style="padding:13px 0;border-bottom:1px solid ${t.line}"><span style="display:inline-block;padding:4px 10px;border-radius:8px;font:700 14px/1.3 ${font};background:${look[kind][0]};color:${look[kind][1]}">${kind}</span></td><td style="padding:13px 0;border-bottom:1px solid ${t.line};font:400 17px/1.5 ${font};color:${t.text}">${safe(what)}</td></tr>`)
    .join("");
  const body = card(
    `${line(`${safe(brand.name)} ${safe(data.version)}`, t.muted)}
${space(6)}
${heading(safe(data.title), t.text, 40)}
${space(14)}
${line(safe(data.about), t.text)}
${space(24)}
${button("See how it works", data.url, t.primary, t.onPrimary)}
${space(28)}
${table(rows, `border-top:1px solid ${t.line}`)}
${space(18)}
${line(`<a href="${link(data.allUrl)}" target="_blank" style="color:${t.text}">Every change so far</a>`, t.text, 16)}`,
    t,
  );
  const text = plain(`${brand.name} ${data.version}: ${data.title}`, data.about, `See how it works: ${data.url}`, data.changes.map((c) => `${c.kind}: ${c.what}`).join("\n"), `Every change so far: ${data.allUrl}`, `Stop product news: ${data.unsubscribeUrl}`);
  return { subject, html: page({ subject, peek: data.about, body, theme: t, foot: `<a href="${link(data.unsubscribeUrl)}" target="_blank" style="color:${t.muted}">Stop product news</a>. You'll still get receipts.<br>` }), text };
};

export default productUpdate;
