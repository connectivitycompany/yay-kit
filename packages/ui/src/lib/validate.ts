/** Checks an IBAN's shape and its check digits. It can't tell whether the account exists. */
export const isIban = (text: string) => {
  const iban = text.replace(/\s/g, "").toUpperCase();
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(iban)) return false;
  const digits = [...iban.slice(4), ...iban.slice(0, 4)].map((letter) => parseInt(letter, 36)).join("");
  return [...digits].reduce((rest, digit) => (rest * 10 + Number(digit)) % 97, 0) === 1;
};

/** Whether a card's "MM/YY" is a real month that hasn't passed. A card works until its month ends. */
export const isExpiryValid = (text: string, now = new Date()) => {
  const found = /^\s*(\d{1,2})\s*[/-]?\s*(\d{2}|\d{4})\s*$/.exec(text);
  if (!found) return false;
  const month = Number(found[1]), year = found[2]!.length === 2 ? 2000 + Number(found[2]) : Number(found[2]);
  return month >= 1 && month <= 12 && new Date(year, month, 1) > now && year < now.getFullYear() + 25;
};

/** Letters, numbers, dots, dashes and underscores, starting with a letter or number, without two marks in a row. */
export const isUsername = (text: string, { min = 3, max = 20 } = {}) => text.length >= min && text.length <= max && /^[a-z0-9]+(?:[._-][a-z0-9]+)*$/i.test(text);

/** Moves to the first field with a mistake, after a form didn't pass. Returns that field. */
export const focusFirstError = (form: HTMLElement) => {
  const field = form.querySelector<HTMLElement>('[aria-invalid="true"], :is(input, select, textarea):invalid');
  field?.focus({ preventScroll: true });
  field?.scrollIntoView({ block: "center", behavior: window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  return field;
};
