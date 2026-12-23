import type { DailyEntry, InventoryItem, LedgerState, Locale, ThemePreference } from "../types";
import { currentMonth } from "./calculations";
import { createDemoState } from "./demoData";

export const STORAGE_KEY = "tana.ledger.v1";

function isLocale(value: unknown): value is Locale {
  return value === "ja" || value === "en";
}

function isTheme(value: unknown): value is ThemePreference {
  return value === "light" || value === "dark" || value === "system";
}

function asNumber(value: unknown, fallback = 0): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function asString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function parseItem(value: unknown): InventoryItem | null {
  if (!value || typeof value !== "object") return null;
  const item = value as Record<string, unknown>;
  const id = asString(item.id);
  const name = asString(item.name);
  if (!id || !name) return null;
  return {
    id,
    name,
    nameEn: asString(item.nameEn) || undefined,
    category: asString(item.category, "food"),
    unit: asString(item.unit),
    unitEn: asString(item.unitEn) || undefined,
    unitCost: Math.max(0, asNumber(item.unitCost)),
    openingQty: Math.max(0, asNumber(item.openingQty)),
    currentQty: Math.max(0, asNumber(item.currentQty)),
    reorderPoint: Math.max(0, asNumber(item.reorderPoint)),
  };
}

function parseEntry(value: unknown): DailyEntry | null {
  if (!value || typeof value !== "object") return null;
  const entry = value as Record<string, unknown>;
  const id = asString(entry.id);
  const date = asString(entry.date);
  if (!id || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  return {
    id,
    date,
    sales: Math.max(0, asNumber(entry.sales)),
    guests: Math.max(0, Math.round(asNumber(entry.guests))),
    purchases: Math.max(0, asNumber(entry.purchases)),
    memo: asString(entry.memo),
  };
}

export function parseLedger(value: unknown): LedgerState | null {
  if (!value || typeof value !== "object") return null;
  const raw = value as Record<string, unknown>;
  if (raw.version !== 1) return null;
  const items = Array.isArray(raw.items) ? raw.items.map(parseItem).filter((item): item is InventoryItem => item !== null) : [];
  const entries = Array.isArray(raw.entries)
    ? raw.entries.map(parseEntry).filter((entry): entry is DailyEntry => entry !== null)
    : [];
  const categories = Array.isArray(raw.categories)
    ? raw.categories.filter((category): category is string => typeof category === "string" && category.trim() !== "")
    : [];

  return {
    version: 1,
    shopName: asString(raw.shopName),
    shopNameEn: asString(raw.shopNameEn) || undefined,
    isDemo: Boolean(raw.isDemo),
    locale: isLocale(raw.locale) ? raw.locale : "ja",
    theme: isTheme(raw.theme) ? raw.theme : "system",
    selectedMonth: /^\d{4}-\d{2}$/.test(asString(raw.selectedMonth))
      ? asString(raw.selectedMonth)
      : currentMonth(),
    categories: categories.length > 0 ? categories : ["liquor", "beerWine", "softDrinks", "food"],
    items,
    entries,
  };
}

export function loadLedger(): LedgerState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDemoState();
    const parsed = parseLedger(JSON.parse(raw));
    return parsed ?? createDemoState();
  } catch {
    return createDemoState();
  }
}

export function saveLedger(state: LedgerState): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function serializeBackup(state: LedgerState): string {
  return JSON.stringify(
    {
      ...state,
      exportedAt: new Date().toISOString(),
      app: "tana",
    },
    null,
    2,
  );
}
