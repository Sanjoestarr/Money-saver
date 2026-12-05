// Popular currencies shown at the top of the picker.
const POPULAR = ["MYR", "USD", "SGD", "EUR", "GBP", "CNY", "JPY", "IDR", "THB", "PHP", "AUD", "INR", "HKD", "KRW", "TWD", "VND"];

export type CurrencyOption = { code: string; name: string; symbol: string; label: string };

function symbolFor(code: string) {
  try {
    return (
      new Intl.NumberFormat("en", { style: "currency", currency: code, currencyDisplay: "narrowSymbol" })
        .formatToParts(0)
        .find((p) => p.type === "currency")?.value ?? code
    );
  } catch {
    return code;
  }
}

/** Every currency the browser/server knows about (ISO 4217), popular ones first. */
function buildCurrencies(): CurrencyOption[] {
  const codes = Intl.supportedValuesOf("currency");
  const names = new Intl.DisplayNames(["en"], { type: "currency" });
  const all = codes.map((code) => {
    const name = names.of(code) ?? code;
    const symbol = symbolFor(code);
    const label = symbol !== code ? `${name} (${symbol})` : name;
    return { code, name, symbol, label };
  });
  const rank = (c: string) => {
    const i = POPULAR.indexOf(c);
    return i === -1 ? POPULAR.length : i;
  };
  return all.sort((a, b) => rank(a.code) - rank(b.code) || a.name.localeCompare(b.name));
}

export const CURRENCIES = buildCurrencies();

const CURRENCY_SET = new Set(CURRENCIES.map((c) => c.code));

export function isSupportedCurrency(code: string) {
  return CURRENCY_SET.has(code);
}

const formatters = new Map<string, Intl.NumberFormat>();

export function formatMoney(amount: number, currency: string) {
  let f = formatters.get(currency);
  if (!f) {
    f = new Intl.NumberFormat("en", {
      style: "currency",
      currency,
      currencyDisplay: "narrowSymbol",
    });
    formatters.set(currency, f);
  }
  return f.format(amount);
}

/** "2026-12" → first day of that month as a UTC Date. */
export function monthStart(month: string) {
  const [y, m] = month.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, 1));
}

export function nextMonthStart(month: string) {
  const [y, m] = month.split("-").map(Number);
  return new Date(Date.UTC(y, m, 1));
}

/** Current month as "YYYY-MM". */
export function currentMonth() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

export function shiftMonth(month: string, delta: number) {
  const [y, m] = month.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1 + delta, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}

export function isValidMonth(value: unknown): value is string {
  return typeof value === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(value);
}

export function monthLabel(month: string) {
  return monthStart(month).toLocaleDateString("en", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

/** Today's date as "YYYY-MM-DD" in the browser/server local time. */
export function todayISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function dateLabel(iso: string) {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
}
