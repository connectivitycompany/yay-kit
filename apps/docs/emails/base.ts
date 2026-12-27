/* The shell every email shares. Email apps ignore most CSS, so this is tables and inline styles on purpose. */

export const brand = { name: "Harbour Studio", url: "https://example.com", address: "12 Quay Street, Rotterdam" };

export const theme = {
  canvas: "#f4f5f2",
  surface: "#fffffd",
  line: "#dbdcd9",
  text: "#121412",
  muted: "#5e655e",
  primary: "#4d6b00",
  onPrimary: "#ffffff",
  accent: "#7b2d3b",
  onAccent: "#ffffff",
};

export type Theme = typeof theme;
export type Email = { subject: string; html: string; text: string };

export const font = "'Outfit','Avenir Next','Segoe UI',Helvetica,Arial,sans-serif";

/** Names and other words from people go through this, so they can't add their own HTML. */
export const safe = (words: string | number) =>
  String(words).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Only web and mail links. Anything else goes to your site. */
export const link = (url: string) => safe(/^(https?:\/\/|mailto:)/i.test(url) ? url : brand.url);

export const heading = (words: string, color: string, size = 34) =>
  `<h1 style="margin:0;font:800 ${size}px/1.05 ${font};letter-spacing:-1px;color:${color}">${words}</h1>`;

export const line = (words: string, color: string, size = 17) => `<p style="margin:0;font:400 ${size}px/1.5 ${font};color:${color}">${words}</p>`;

export const space = (height: number) => `<div style="height:${height}px;line-height:${height}px;font-size:1px">&nbsp;</div>`;

export const table = (rows: string, style = "") => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate;${style}">${rows}</table>`;

export const button = (words: string, url: string, background: string, color: string) =>
  `<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td bgcolor="${background}" style="border-radius:12px"><a href="${link(url)}" target="_blank" style="display:inline-block;padding:14px 26px;font:700 17px/1.2 ${font};color:${color};text-decoration:none;border-radius:12px">${words}</a></td></tr></table>`;

/** One white card with the whole message in it. `top` adds a coloured rule along the top edge. */
export const card = (body: string, t: Theme, top?: string) =>
  table(`${top ? `<tr><td height="8" style="height:8px;line-height:8px;font-size:1px;background:${top};border-radius:18px 18px 0 0">&nbsp;</td></tr>` : ""}<tr><td style="padding:32px 28px;background:${t.surface};border-radius:${top ? "0 0 18px 18px" : "18px"}">${body}</td></tr>`);

/** Names on the left, values on the right, a line under each. */
export const facts = (rows: [string, string][], t: Theme) =>
  table(rows.map(([name, value]) => `<tr><td valign="top" style="padding:11px 16px 11px 0;border-bottom:1px solid ${t.line};font:400 16px/1.4 ${font};color:${t.muted};white-space:nowrap">${safe(name)}</td><td valign="top" align="right" style="padding:11px 0;border-bottom:1px solid ${t.line};font:600 16px/1.4 ${font};color:${t.text}">${safe(value)}</td></tr>`).join(""));

/** Prices come in cents, so nothing gets rounded wrong. */
export const money = (cents: number, currency: string) => new Intl.NumberFormat("en", { style: "currency", currency }).format(cents / 100);

/** A quiet text link, for the second choice under a button. */
export const textLink = (words: string, url: string, color: string) => `<a href="${link(url)}" target="_blank" style="font:600 16px/1.5 ${font};color:${color};text-decoration:underline">${words}</a>`;

/** The plain-text twin of every email, for inboxes that don't show pictures and colours. */
export const plain = (...parts: (string | false | undefined)[]) => [...parts.filter(Boolean), `${brand.name}, ${brand.address}`].join("\n\n");

/** `peek` is the grey line people see next to the subject in their inbox. */
export const page = ({ subject, peek, body, theme: t, foot = "" }: { subject: string; peek: string; body: string; theme: Theme; foot?: string }) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<title>${safe(subject)}</title>
</head>
<body style="margin:0;padding:0;background:${t.canvas};-webkit-text-size-adjust:100%">
<div style="display:none;max-height:0;overflow:hidden">${safe(peek)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${t.canvas}"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;text-align:left">
<tr><td style="padding:0 4px 18px"><a href="${link(brand.url)}" style="font:800 20px/1 ${font};letter-spacing:-0.5px;color:${t.text};text-decoration:none">${safe(brand.name)}</a></td></tr>
<tr><td>${body}</td></tr>
<tr><td style="padding:22px 4px 0;font:400 14px/1.5 ${font};color:${t.muted}">${foot}${safe(brand.name)}, ${safe(brand.address)}</td></tr>
</table>
</td></tr></table>
</body>
</html>`;
