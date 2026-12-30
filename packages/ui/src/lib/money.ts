/** A price in someone's own way of writing it. Whole prices lose their ".00" with `short`. */
export const formatPrice = (amount: number, currency = "USD", { locale, short = false }: { locale?: string; short?: boolean } = {}) =>
  new Intl.NumberFormat(locale, { style: "currency", currency, ...(short && Number.isInteger(amount) ? { maximumFractionDigits: 0 } : {}) }).format(amount);

/** "$12.00 – $30.00" for a product with options, or one price when they all cost the same. */
export const formatPriceRange = (prices: number[], currency = "USD", options?: { locale?: string; short?: boolean }) => {
  if (!prices.length) return "";
  const low = formatPrice(Math.min(...prices), currency, options), high = formatPrice(Math.max(...prices), currency, options);
  return low === high ? low : `${low} – ${high}`;
};

/** Reads a typed price, like "$1,234.50" or "1.234,50 €", with the locale's own marks. Null when it isn't one. */
export const parseMoney = (text: string, locale?: string): number | null => {
  const decimal = new Intl.NumberFormat(locale).formatToParts(1.5).find(({ type }) => type === "decimal")?.value ?? ".";
  const kept = [...text].filter((mark) => /\d/.test(mark) || mark === decimal).join("");
  const number = kept.replace(decimal, ".");
  if (!/^(\d+\.?\d*|\.\d+)$/.test(number)) return null;
  return Number(number) * (/^\s*[-−(]/.test(text) ? -1 : 1);
};

/** How much cheaper something is, in whole percent. Rounded down, so the promise always holds. */
export const discountPercent = (before: number, now: number) => (before > 0 && now < before ? Math.floor(((before - now) / before) * 100 + 1e-9) : 0);

/** A bill with a tip (0.15 is 15%), shared so the parts add up to the last cent. The first people pay the odd cents. */
export const splitTip = (bill: number, { tip = 0, people = 1 }: { tip?: number; people?: number } = {}) => {
  const tipCents = Math.round(bill * tip * 100), cents = Math.round(bill * 100) + tipCents, each = Math.floor(cents / people);
  return { tip: tipCents / 100, total: cents / 100, shares: Array.from({ length: people }, (_, i) => (each + (i < cents - each * people ? 1 : 0)) / 100) };
};
