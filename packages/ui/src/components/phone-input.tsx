"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { CheckIcon } from "../lib/icons";
import { useFieldControl } from "./field";
import { Command, CommandEmpty, CommandInput, CommandItem, CommandList } from "./command";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";
import { useLocale } from "./i18n";

/**
 * PhoneInput — a country picker (flag + calling code) in front of the number.
 * The number is spaced out as you type; `onValueChange` gets the full
 * international form, e.g. "+37491234567" (E.164), ready to store.
 *
 * Country names come from the reader's language (Intl.DisplayNames), and the
 * starting country from their locale unless you pass `defaultCountry`.
 *
 * The picker is a searchable list by default; pass `native` for the
 * browser's own select.
 */

// ISO code + calling code
const RAW =
  "AF93 AL355 DZ213 AD376 AO244 AG1 AR54 AM374 AU61 AT43 AZ994 BS1 BH973 BD880 BB1 BY375 BE32 BZ501 BJ229 BT975 BO591 BA387 BW267 BR55 BN673 BG359 BF226 BI257 KH855 CM237 CA1 CV238 CF236 TD235 CL56 CN86 CO57 KM269 CG242 CD243 CR506 CI225 HR385 CU53 CY357 CZ420 DK45 DJ253 DM1 DO1 EC593 EG20 SV503 GQ240 ER291 EE372 SZ268 ET251 FJ679 FI358 FR33 GA241 GM220 GE995 DE49 GH233 GR30 GD1 GT502 GN224 GW245 GY592 HT509 HN504 HK852 HU36 IS354 IN91 ID62 IR98 IQ964 IE353 IL972 IT39 JM1 JP81 JO962 KZ7 KE254 KI686 XK383 KW965 KG996 LA856 LV371 LB961 LS266 LR231 LY218 LI423 LT370 LU352 MO853 MG261 MW265 MY60 MV960 ML223 MT356 MH692 MR222 MU230 MX52 FM691 MD373 MC377 MN976 ME382 MA212 MZ258 MM95 NA264 NR674 NP977 NL31 NZ64 NI505 NE227 NG234 KP850 MK389 NO47 OM968 PK92 PW680 PS970 PA507 PG675 PY595 PE51 PH63 PL48 PT351 PR1 QA974 RO40 RU7 RW250 KN1 LC1 VC1 WS685 SM378 ST239 SA966 SN221 RS381 SC248 SL232 SG65 SK421 SI386 SB677 SO252 ZA27 KR82 SS211 ES34 LK94 SD249 SR597 SE46 CH41 SY963 TW886 TJ992 TZ255 TH66 TL670 TG228 TO676 TT1 TN216 TR90 TM993 TV688 UG256 UA380 AE971 GB44 US1 UY598 UZ998 VU678 VA39 VE58 VN84 YE967 ZM260 ZW263";

export interface PhoneCountry {
  code: string;
  dial: string;
  name: string;
  flag: string;
}

const flagOf = (code: string) => String.fromCodePoint(...[...code].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65));

/** Codes only, no names — identical on server and client. */
const rawCountries = (): PhoneCountry[] => RAW.split(" ").map((t) => ({ code: t.slice(0, 2), dial: t.slice(2), name: t.slice(0, 2), flag: flagOf(t.slice(0, 2)) }));

export const phoneCountries = (locale: string): PhoneCountry[] => {
  let names: Intl.DisplayNames | null = null;
  try {
    names = new Intl.DisplayNames([locale], { type: "region" });
  } catch {
    /* very old engines */
  }
  const fallback: Record<string, string> = { XK: "Kosovo" };
  return RAW.split(" ")
    .map((t) => {
      const code = t.slice(0, 2);
      const name = names?.of(code);
      return { code, dial: t.slice(2), name: name && name !== code ? name : (fallback[code] ?? code), flag: flagOf(code) };
    })
    .sort((a, b) => a.name.localeCompare(b.name, locale));
};

/** Light grouping so long numbers are easy to read back. */
export const formatNational = (digits: string, dial: string) => {
  if (dial === "1") {
    const a = digits.slice(0, 3), b = digits.slice(3, 6), c = digits.slice(6, 10);
    if (digits.length <= 3) return a;
    if (digits.length <= 6) return `(${a}) ${b}`;
    return `(${a}) ${b}-${c}${digits.slice(10)}`;
  }
  const groups: string[] = [];
  let rest = digits;
  while (rest.length > 4) {
    groups.push(rest.slice(0, 3));
    rest = rest.slice(3);
  }
  if (rest) groups.push(rest);
  return groups.join(" ");
};

const pickerClass =
  "flex shrink-0 items-center gap-1.5 border-e-2 border-dashed border-line bg-sunken/60 ps-3 pe-2 font-display text-sm font-bold transition-colors";

const PickerFace = ({ country }: { country: PhoneCountry }) => (
  <>
    <span aria-hidden="true" className="text-lg leading-none">{country.flag}</span>
    <span aria-hidden="true" className="tabular-nums">+{country.dial}</span>
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-3.5 text-fg-muted" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 9l6 6 6-6" />
    </svg>
  </>
);

export interface PhoneInputProps extends Omit<ComponentProps<"input">, "value" | "defaultValue" | "onChange" | "type"> {
  /** E.164, e.g. "+37491234567". */
  value?: string;
  defaultValue?: string;
  onValueChange?: (e164: string, detail: { country: string; national: string }) => void;
  defaultCountry?: string;
  locale?: string;
  countryLabel?: string;
  /** Use the browser's own select for the country instead of the searchable list. */
  native?: boolean;
  searchPlaceholder?: string;
  emptyText?: ReactNode;
}

export const PhoneInput = ({
  value: valueProp,
  defaultValue,
  onValueChange,
  defaultCountry,
  locale: localeProp,
  countryLabel = "Country calling code",
  native = false,
  searchPlaceholder = "Search countries…",
  emptyText = "No countries found",
  className,
  name,
  ...props
}: PhoneInputProps) => {
  const control = useFieldControl(props) as ComponentProps<"input">;
  const locale = useLocale(localeProp);
  // Country names come from the browser's own language data, which can differ
  // from the server's — so the translated, sorted list is built after mounting.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const countries = useMemo(() => (mounted ? phoneCountries(locale) : rawCountries()), [locale, mounted]);

  const regionGuess = useMemo(() => {
    try {
      return new Intl.Locale(locale).maximize().region ?? "US";
    } catch {
      return "US";
    }
  }, [locale]);

  // split an incoming E.164 into country + national digits (longest dial code wins)
  const split = useCallback(
    (e164: string | undefined, prefer?: string) => {
      const d = (e164 ?? "").replace(/\D/g, "");
      if (!d) return null;
      const matches = countries.filter((c) => d.startsWith(c.dial)).sort((a, b) => b.dial.length - a.dial.length);
      const best = matches.find((c) => c.code === prefer) ?? matches[0];
      return best ? { country: best.code, national: d.slice(best.dial.length) } : null;
    },
    [countries],
  );

  const initial = split(valueProp ?? defaultValue, defaultCountry);
  const [country, setCountry] = useState(initial?.country ?? defaultCountry ?? "");
  const [national, setNational] = useState(initial?.national ?? "");
  const current = countries.find((c) => c.code === (country || regionGuess)) ?? countries.find((c) => c.code === "US")!;

  // follow controlled value
  useEffect(() => {
    if (valueProp === undefined) return;
    const s = split(valueProp, current.code);
    if (s) {
      setCountry(s.country);
      setNational(s.national);
    } else setNational("");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [valueProp]);

  const inputRef = useRef<HTMLInputElement>(null);
  const caretDigits = useRef<number | null>(null);
  useLayoutEffect(() => {
    const el = inputRef.current;
    if (!el || caretDigits.current === null || document.activeElement !== el) return;
    let seen = 0, pos = 0;
    while (pos < el.value.length && seen < caretDigits.current) {
      if (/\d/.test(el.value[pos]!)) seen++;
      pos++;
    }
    el.setSelectionRange(pos, pos);
    caretDigits.current = null;
  });

  const emit = (code: string, digits: string) => {
    const c = countries.find((x) => x.code === code)!;
    onValueChange?.(digits ? `+${c.dial}${digits}` : "", { country: code, national: digits });
  };

  const [open, setOpen] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  // show the chosen country in the middle of the list when it opens
  useEffect(() => {
    if (!open) return;
    const id = requestAnimationFrame(() =>
      listRef.current?.querySelector("[data-current]")?.scrollIntoView?.({ block: "center" }),
    );
    return () => cancelAnimationFrame(id);
  }, [open]);

  const pick = (code: string) => {
    setCountry(code);
    setOpen(false);
    emit(code, national);
  };

  return (
    <div
      data-slot="phone-input"
      className={cn(
        "flex h-11 w-full min-w-0 items-stretch overflow-hidden rounded-sticker border-2 border-line bg-surface",
        "shadow-[inset_0_2px_0_rgb(var(--yay-shadow-ink)/0.05)] transition-[border-color] duration-(--yay-duration-base) hover:border-fg-muted/60",
        "has-[:focus-visible]:border-fg has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-dashed has-[:focus-visible]:outline-offset-3 has-[:focus-visible]:outline-focus",
        "has-[input[aria-invalid=true]]:border-danger has-[input[aria-invalid=true]]:bg-danger/5 has-[:disabled]:opacity-55",
        className,
      )}
    >
      {native ? (
        <span className={cn(pickerClass, "relative")}>
          <PickerFace country={current} />
          <select
            aria-label={countryLabel}
            value={current.code}
            disabled={control.disabled}
            onChange={(e) => pick(e.target.value)}
            className="absolute inset-0 cursor-pointer opacity-0"
          >
            {countries.map((c) => (
              <option key={c.code} value={c.code}>
                {c.flag} {c.name} (+{c.dial})
              </option>
            ))}
          </select>
        </span>
      ) : (
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger
            type="button"
            aria-label={`${countryLabel}: ${current.name} +${current.dial}`}
            disabled={control.disabled}
            className={cn(pickerClass, "cursor-pointer outline-none hover:bg-sunken disabled:cursor-not-allowed")}
          >
            <PickerFace country={current} />
          </PopoverTrigger>
          <PopoverContent align="start" arrow={false} className="flex max-h-(--radix-popover-content-available-height) w-76 flex-col p-0">
            <Command label={countryLabel} className="min-h-0 flex-1 rounded-[inherit] border-0 bg-transparent shadow-none">
              <CommandInput placeholder={searchPlaceholder} aria-label={searchPlaceholder} />
              <CommandList ref={listRef} className="max-h-72 min-h-0">
                <CommandEmpty>{emptyText}</CommandEmpty>
                {countries.map((c) => (
                  <CommandItem
                    key={c.code}
                    value={c.name}
                    keywords={[c.code, `+${c.dial}`]}
                    data-current={c.code === current.code ? "" : undefined}
                    onSelect={() => pick(c.code)}
                  >
                    <span aria-hidden="true" className="text-lg leading-none">{c.flag}</span>
                    <span className="min-w-0 flex-1 truncate">{c.name}</span>
                    <span className="tabular-nums opacity-70">+{c.dial}</span>
                    <CheckIcon aria-hidden="true" className={cn("size-4 shrink-0", c.code !== current.code && "invisible")} />
                  </CommandItem>
                ))}
              </CommandList>
            </Command>
          </PopoverContent>
        </Popover>
      )}
      <input
        ref={inputRef}
        type="tel"
        inputMode="tel"
        autoComplete="tel-national"
        {...props}
        {...control}
        value={formatNational(national, current.dial)}
        onChange={(e) => {
          const el = e.target;
          const before = el.value.slice(0, el.selectionStart ?? el.value.length);
          caretDigits.current = before.replace(/\D/g, "").length;
          let digits = el.value.replace(/\D/g, "").slice(0, 15);
          // someone pasted "+374 91 …" — pick the country from it
          if (el.value.trim().startsWith("+")) {
            const s = split(el.value, current.code);
            if (s) {
              setCountry(s.country);
              digits = s.national;
              caretDigits.current = digits.length;
              setNational(digits);
              emit(s.country, digits);
              return;
            }
          }
          setNational(digits);
          emit(current.code, digits);
        }}
        className="min-w-0 flex-1 bg-transparent px-3 text-base tabular-nums text-fg outline-none placeholder:text-fg-muted"
      />
      {name ? <input type="hidden" name={name} value={national ? `+${current.dial}${national}` : ""} /> : null}
    </div>
  );
};
