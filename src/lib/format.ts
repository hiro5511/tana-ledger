import type { Locale } from "../types";

export function formatYen(value: number, locale: Locale): string {
  return new Intl.NumberFormat(locale === "ja" ? "ja-JP" : "en-US", {
    style: "currency",
    currency: "JPY",
    maximumFractionDigits: 0,
  }).format(Math.round(value));
}

export function formatNumber(value: number, locale: Locale, digits = 0): string {
  return new Intl.NumberFormat(locale === "ja" ? "ja-JP" : "en-US", {
    maximumFractionDigits: digits,
    minimumFractionDigits: 0,
  }).format(value);
}

export function formatPercent(ratio: number | null, locale: Locale): string {
  if (ratio === null) return "—";
  return new Intl.NumberFormat(locale === "ja" ? "ja-JP" : "en-US", {
    style: "percent",
    maximumFractionDigits: 1,
    minimumFractionDigits: 1,
  }).format(ratio);
}

export function formatMonth(month: string, locale: Locale): string {
  const [year, mon] = month.split("-").map(Number);
  const date = new Date(year, (mon ?? 1) - 1, 1);
  return new Intl.DateTimeFormat(locale === "ja" ? "ja-JP" : "en-US", {
    year: "numeric",
    month: "long",
  }).format(date);
}

export function formatDay(iso: string, locale: Locale): string {
  const [year, mon, day] = iso.split("-").map(Number);
  const date = new Date(year, (mon ?? 1) - 1, day ?? 1);
  return new Intl.DateTimeFormat(locale === "ja" ? "ja-JP" : "en-US", {
    month: "short",
    day: "numeric",
    weekday: "short",
  }).format(date);
}

export function formatQty(value: number, locale: Locale): string {
  const digits = Number.isInteger(value) ? 0 : 2;
  return formatNumber(value, locale, digits);
}

export function parseLooseNumber(raw: string): number {
  const normalized = raw.replace(/,/g, "").trim();
  if (normalized === "" || normalized === "-" || normalized === ".") return 0;
  const value = Number(normalized);
  return Number.isFinite(value) ? value : 0;
}
