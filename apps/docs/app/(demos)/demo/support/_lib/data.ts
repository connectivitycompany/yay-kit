/**
 * Tickets, customers and saved replies. Swap for your help-desk API;
 * suggestReply() is where a real AI model would go.
 */
export type TicketStatus = "open" | "waiting" | "solved";
export type Priority = "low" | "normal" | "urgent";
export interface Msg { from: "customer" | "agent" | "note"; who: string; text: string; at: string }
export interface Ticket {
  id: string;
  subject: string;
  customerId: string;
  status: TicketStatus;
  priority: Priority;
  channel: "email" | "chat" | "instagram";
  tags: string[];
  messages: Msg[];
  unread?: boolean;
}
export interface Customer { id: string; name: string; email: string; plan: string; since: string; orders: { id: string; what: string; status: string }[]; tone: "tomato" | "sky" | "mint" | "sunny" | "berry" }

export const customers: Customer[] = [
  { id: "sam", name: "Sam Lee", email: "sam@example.com", plan: "Shop owner", since: "2024", orders: [{ id: "YAY-1240", what: "40 holo cats", status: "Shipped" }, { id: "YAY-1188", what: "Menu stickers", status: "Delivered" }], tone: "sky" },
  { id: "karen", name: "Karen Petrosyan", email: "karen@example.com", plan: "Personal", since: "2025", orders: [{ id: "YAY-1251", what: "Name labels", status: "Printing" }], tone: "sunny" },
  { id: "mia", name: "Mia Chen", email: "mia@example.com", plan: "Business", since: "2023", orders: [{ id: "YAY-1230", what: "Event pack (2,000)", status: "Delivered" }], tone: "berry" },
  { id: "ben", name: "Ben Okafor", email: "ben@example.com", plan: "Personal", since: "2026", orders: [], tone: "mint" },
];

const ago = (min: number) => new Date(Date.now() - min * 60_000).toISOString();

export const seedTickets: Ticket[] = [
  { id: "t1", subject: "Order arrived with a torn corner", customerId: "sam", status: "open", priority: "urgent", channel: "email", tags: ["damaged", "shipping"], unread: true, messages: [
    { from: "customer", who: "Sam Lee", text: "Hi! My order YAY-1240 arrived today but the box was crushed and about 10 stickers have torn corners. Photos attached. Can you help?", at: ago(42) },
  ] },
  { id: "t2", subject: "Can I change the size after ordering?", customerId: "karen", status: "open", priority: "normal", channel: "chat", tags: ["order change"], unread: true, messages: [
    { from: "customer", who: "Karen Petrosyan", text: "I ordered name labels at 5cm but I think 4cm would fit better. Is it too late?", at: ago(15) },
  ] },
  { id: "t3", subject: "Invoice for our accounting", customerId: "mia", status: "waiting", priority: "low", channel: "email", tags: ["billing"], messages: [
    { from: "customer", who: "Mia Chen", text: "Could you send a proper invoice with our company tax number for the event pack?", at: ago(300) },
    { from: "agent", who: "Ani", text: "Of course! What tax number should we put on it?", at: ago(280) },
  ] },
  { id: "t4", subject: "Do you ship to Georgia?", customerId: "ben", status: "solved", priority: "low", channel: "instagram", tags: ["shipping"], messages: [
    { from: "customer", who: "Ben Okafor", text: "Do you ship to Tbilisi?", at: ago(1440) },
    { from: "agent", who: "Ani", text: "Yes — 3 to 5 working days, $8 flat.", at: ago(1430) },
    { from: "customer", who: "Ben Okafor", text: "Perfect, thanks!", at: ago(1400) },
  ] },
];

export const savedReplies = [
  { id: "sorry", title: "Sorry + reprint", text: "I'm so sorry about that! I've started a free reprint of the damaged stickers — they'll ship tomorrow with tracking. No need to send anything back." },
  { id: "change", title: "Order change (still possible)", text: "Good news — your order hasn't gone to print yet, so I've changed it for you. You'll get an updated confirmation by email." },
  { id: "invoice", title: "Invoice on its way", text: "Here's your invoice with your company details. Let me know if anything needs changing." },
  { id: "shipping", title: "Shipping times", text: "We ship within 2 working days. Armenia: 1–2 days. Abroad: 3–7 days with tracking." },
];

/** Stand-in for an AI model: a suggested reply based on the ticket. */
export function suggestReply(t: Ticket, customer: Customer): { text: string; why: string } {
  const last = t.messages.filter((m) => m.from === "customer").at(-1)?.text.toLowerCase() ?? "";
  if (/torn|damaged|crushed|broken/.test(last)) return { text: `Hi ${customer.name.split(" ")[0]}, I'm so sorry your order ${customer.orders[0]?.id ?? ""} arrived damaged. I've started a free reprint of the torn stickers and it ships tomorrow with tracking. You don't need to send anything back.`, why: "Damage reported on a shipped order; reprints are free under 20 stickers." };
  if (/change|size|too late/.test(last)) return { text: `Hi ${customer.name.split(" ")[0]}, it's not too late! Your order is still in the queue, so I've switched it to 4 cm. You'll get a new confirmation in a minute.`, why: "Order status is “Printing” but the batch hasn't started." };
  if (/invoice|tax/.test(last)) return { text: "Here's your invoice with your company details attached. Let me know if anything needs changing!", why: "Billing request with details already provided." };
  return { text: "Thanks for reaching out! Let me check and get back to you shortly.", why: "No clear match — a holding reply." };
}
