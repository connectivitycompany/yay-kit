import { button, card, facts, heading, line, page, plain, space, theme, type Email, type Theme } from "./base";

/* A security notice. It says what happened first, and only asks for something if it wasn't them. */
export type NewSignIn = { when: string; device: string; place: string; ip: string; url: string };

export const sample: NewSignIn = { when: "28 December 2026, 09:14 CET", device: "Chrome on macOS", place: "Utrecht, Netherlands", ip: "203.0.113.24", url: "https://example.com/security" };

const newSignIn = (data: NewSignIn, t: Theme = theme): Email => {
  const subject = `New sign-in from ${data.place}`;
  const rows: [string, string][] = [["When", data.when], ["Device", data.device], ["Near", data.place], ["IP address", data.ip]];
  const body = card(
    `${heading("Someone signed in on a new device", t.text, 34)}
${space(18)}
${facts(rows, t)}
${space(24)}
${line("<strong>Was it you?</strong> Then you're done, there's nothing to do.", t.text)}
${space(10)}
${line("<strong>Not you?</strong> Secure your account now. This signs out every device and asks for a new password.", t.text)}
${space(24)}
${button("Secure my account", data.url, t.primary, t.onPrimary)}`,
    t,
    t.accent,
  );
  const text = plain("Someone signed in to your account on a new device.", rows.map((r) => r.join(": ")).join("\n"), "Was it you? Then you're done, there's nothing to do.", `Not you? Secure your account now: ${data.url}`);
  return { subject, html: page({ subject, peek: `${data.device}, ${data.when}. Was it you?`, body, theme: t, foot: "We send this for every new device. The place is a guess from the IP address.<br>" }), text };
};

export default newSignIn;
