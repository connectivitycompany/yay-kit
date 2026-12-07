/**
 * Where this app lives. On the YaYKit site it's /demo/menu;
 * in your project change it to "" (site root) or e.g. "/order".
 */
export const BASE = "/demo/menu";
export const cafe = { name: "Lemon Café", table: "7", currency: "USD", locale: "en-US" };
export const money = new Intl.NumberFormat(cafe.locale, { style: "currency", currency: cafe.currency });
