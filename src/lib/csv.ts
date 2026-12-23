import type { DailyEntry, InventoryItem, Locale } from "../types";
import { lineValue } from "./calculations";

const FORMULA_LEAD = /^[\s]*[=+\-@\t\r]/;

export function csvEscape(value: string | number): string {
  if (typeof value === "number" && Number.isFinite(value)) {
    return String(value);
  }

  let text = String(value);
  if (FORMULA_LEAD.test(text)) {
    text = `'${text}`;
  }
  if (/[",\n\r]/.test(text)) return `"${text.replace(/"/g, '""')}"`;
  return text;
}

function toCsv(headers: string[], rows: Array<Array<string | number>>): string {
  return [headers, ...rows].map((row) => row.map(csvEscape).join(",")).join("\n") + "\n";
}

export function dailyEntriesCsv(entries: DailyEntry[], locale: Locale): string {
  const headers =
    locale === "ja"
      ? ["日付", "売上", "客数", "仕入れ", "メモ"]
      : ["date", "sales", "guests", "purchases", "memo"];
  const rows = entries
    .slice()
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((entry) => [entry.date, entry.sales, entry.guests, entry.purchases, entry.memo]);
  return toCsv(headers, rows);
}

export function inventoryCsv(
  items: InventoryItem[],
  locale: Locale,
  categoryLabel: (category: string) => string,
  itemName: (item: InventoryItem) => string,
): string {
  const headers =
    locale === "ja"
      ? ["品名", "カテゴリ", "単位", "仕入単価", "期首在庫数", "現在在庫数", "発注点", "在庫金額"]
      : ["name", "category", "unit", "unitCost", "openingQty", "currentQty", "reorderPoint", "stockValue"];
  const rows = items.map((item) => [
    itemName(item),
    categoryLabel(item.category),
    item.unit,
    item.unitCost,
    item.openingQty,
    item.currentQty,
    item.reorderPoint,
    lineValue(item.currentQty, item.unitCost),
  ]);
  return toCsv(headers, rows);
}

export function downloadText(filename: string, contents: string, mime: string): void {
  const blob = new Blob([contents], { type: mime });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
