import type { DailyEntry, InventoryItem, MonthKpis } from "../types";

export function roundYen(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.round(value);
}

export function clampNonNegative(value: number): number {
  if (!Number.isFinite(value) || value < 0) return 0;
  return value;
}

export function lineValue(qty: number, unitCost: number): number {
  return roundYen(clampNonNegative(qty) * clampNonNegative(unitCost));
}

export function inventoryValue(
  items: InventoryItem[],
  field: "currentQty" | "openingQty" = "currentQty",
): number {
  return items.reduce((sum, item) => sum + lineValue(item[field], item.unitCost), 0);
}

export function estimatedCogs(
  openingInventory: number,
  purchases: number,
  currentInventory: number,
): number {
  return roundYen(openingInventory) + roundYen(purchases) - roundYen(currentInventory);
}

export function costRatio(cogs: number, sales: number): number | null {
  if (!Number.isFinite(sales) || sales === 0) return null;
  return cogs / sales;
}

export function averageSpend(sales: number, guests: number): number | null {
  if (!Number.isFinite(guests) || guests === 0) return null;
  return sales / guests;
}

export function isLowStock(item: InventoryItem): boolean {
  return item.currentQty <= item.reorderPoint;
}

export function lowStockItems(items: InventoryItem[]): InventoryItem[] {
  return items
    .filter(isLowStock)
    .slice()
    .sort((a, b) => a.currentQty - a.reorderPoint - (b.currentQty - b.reorderPoint));
}

export function monthPrefix(month: string): string {
  return month.slice(0, 7);
}

export function entriesInMonth(entries: DailyEntry[], month: string): DailyEntry[] {
  const prefix = monthPrefix(month);
  return entries
    .filter((entry) => entry.date.startsWith(prefix))
    .slice()
    .sort((a, b) => a.date.localeCompare(b.date));
}

export function sumEntries(entries: DailyEntry[]): {
  sales: number;
  purchases: number;
  guests: number;
} {
  return entries.reduce(
    (acc, entry) => ({
      sales: acc.sales + roundYen(entry.sales),
      purchases: acc.purchases + roundYen(entry.purchases),
      guests: acc.guests + Math.max(0, Math.round(entry.guests)),
    }),
    { sales: 0, purchases: 0, guests: 0 },
  );
}

export function monthKpis(
  items: InventoryItem[],
  entries: DailyEntry[],
  month: string,
): MonthKpis {
  const monthEntries = entriesInMonth(entries, month);
  const totals = sumEntries(monthEntries);
  const openingInventory = inventoryValue(items, "openingQty");
  const currentInventory = inventoryValue(items, "currentQty");
  const cogs = estimatedCogs(openingInventory, totals.purchases, currentInventory);

  return {
    sales: totals.sales,
    purchases: totals.purchases,
    guests: totals.guests,
    openingInventory,
    currentInventory,
    estimatedCogs: cogs,
    costRatio: costRatio(cogs, totals.sales),
    averageSpend: averageSpend(totals.sales, totals.guests),
  };
}

export function daysInMonth(month: string): string[] {
  const [yearStr, monthStr] = monthPrefix(month).split("-");
  const year = Number(yearStr);
  const monthIndex = Number(monthStr);
  if (!year || !monthIndex) return [];
  const count = new Date(year, monthIndex, 0).getDate();
  return Array.from({ length: count }, (_, i) => {
    const day = String(i + 1).padStart(2, "0");
    return `${yearStr}-${monthStr}-${day}`;
  });
}

export function shiftMonth(month: string, delta: number): string {
  const [yearStr, monthStr] = monthPrefix(month).split("-");
  const date = new Date(Number(yearStr), Number(monthStr) - 1 + delta, 1);
  const year = date.getFullYear();
  const nextMonth = String(date.getMonth() + 1).padStart(2, "0");
  return `${year}-${nextMonth}`;
}

export function currentMonth(now = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

export function todayIso(now = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
