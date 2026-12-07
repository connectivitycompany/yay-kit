/**
 * Where this app lives. On the YaYKit site it's /demo/invoices;
 * in your project change it to "" (site root) or e.g. "/billing".
 */
export const BASE = "/demo/invoices";
export const appName = "Paperclip";
export const logo = { letter: "P", tone: "bg-primary text-on-primary" };
export const user = { name: "Ani Martirosyan", initials: "AM" };
export const nav = [
  { href: "", label: "Invoices" },
  { href: "/new", label: "New invoice" },
];
export const business = { name: "Lemon Stickers", lines: ["21 Teryan St, Yerevan", "hello@lemonstickers.example"] };
export const currency = "USD";
export const money = new Intl.NumberFormat("en-US", { style: "currency", currency });
