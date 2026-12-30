/** Where people write to. Change it here and the whole site follows. */
export const SUPPORT_EMAIL = "connectivity.company.fyi@gmail.com";

export interface SupportMessage {
  name: string;
  surname: string;
  email: string;
  message: string;
}

export const LIMITS: Record<keyof SupportMessage, number> = { name: 80, surname: 80, email: 200, message: 4000 };
/** Email apps cut long links off, so a message that goes through one is shorter. */
export const LINK_LIMIT = 1500;

/** The form and the server agree on what an address looks like. */
export const isAddress = (text: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text);

const oneLine = (text: string) => text.replace(/\s+/g, " ").trim();

export const subjectOf = ({ name, surname }: SupportMessage) => `YaYKit help for ${oneLine(`${name} ${surname}`)}`;
export const bodyOf = ({ name, surname, email, message }: SupportMessage) => `${message.trim()}\n\n${oneLine(`${name} ${surname}`)}\n${oneLine(email)}`;
export const mailLink = (sent: SupportMessage) => `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(subjectOf(sent))}&body=${encodeURIComponent(bodyOf(sent).replace(/\n/g, "\r\n"))}`;
