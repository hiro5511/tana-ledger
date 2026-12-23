import { describe, expect, it } from "vitest";
import type { DailyEntry, InventoryItem } from "../types";
import {
  averageSpend,
  costRatio,
  daysInMonth,
  estimatedCogs,
  inventoryValue,
  isLowStock,
  lineValue,
  lowStockItems,
  monthKpis,
  shiftMonth,
} from "./calculations";

const gin: InventoryItem = {
  id: "gin",
  name: "ハウスジン",
  category: "liquor",
  unit: "本",
  unitCost: 2800,
  openingQty: 8,
  currentQty: 5.5,
  reorderPoint: 3,
};

const lemons: InventoryItem = {
  id: "lemons",
  name: "レモン",
  category: "food",
  unit: "kg",
  unitCost: 600,
  openingQty: 8,
  currentQty: 2,
  reorderPoint: 3,
};

const soda: InventoryItem = {
  id: "soda",
  name: "ソーダ",
  category: "softDrinks",
  unit: "本",
  unitCost: 120,
  openingQty: 48,
  currentQty: 30,
  reorderPoint: 24,
};

describe("inventory valuation", () => {
  it("multiplies quantity by unit cost and rounds to yen", () => {
    expect(lineValue(5.5, 2800)).toBe(15400);
    expect(lineValue(0.333, 1000)).toBe(333);
  });

  it("treats negative quantity or cost as zero", () => {
    expect(lineValue(-2, 500)).toBe(0);
    expect(lineValue(3, -100)).toBe(0);
  });

  it("sums current stock value across items", () => {
    expect(inventoryValue([gin, lemons, soda], "currentQty")).toBe(15400 + 1200 + 3600);
  });

  it("sums opening stock value separately from current stock", () => {
    expect(inventoryValue([gin, lemons], "openingQty")).toBe(22400 + 4800);
    expect(inventoryValue([gin, lemons], "currentQty")).toBe(15400 + 1200);
  });
});

describe("cost ratio", () => {
  it("computes estimated COGS as opening + purchases - current inventory", () => {
    expect(estimatedCogs(100000, 40000, 70000)).toBe(70000);
  });

  it("divides estimated COGS by monthly sales", () => {
    expect(costRatio(70000, 200000)).toBeCloseTo(0.35);
  });

  it("returns null when sales are zero so the UI can avoid division by zero", () => {
    expect(costRatio(12000, 0)).toBeNull();
    expect(costRatio(0, 0)).toBeNull();
  });

  it("allows a negative ratio when inventory rose more than purchases", () => {
    expect(costRatio(estimatedCogs(50000, 0, 80000), 100000)).toBeCloseTo(-0.3);
  });
});

describe("guest spend and low stock", () => {
  it("returns null average spend when guest count is zero", () => {
    expect(averageSpend(50000, 0)).toBeNull();
    expect(averageSpend(50000, 20)).toBe(2500);
  });

  it("flags items at or below the reorder point", () => {
    expect(isLowStock(gin)).toBe(false);
    expect(isLowStock(lemons)).toBe(true);
    expect(isLowStock({ ...soda, currentQty: 24, reorderPoint: 24 })).toBe(true);
  });

  it("sorts low-stock items by how far they sit under the reorder point", () => {
    const ranked = lowStockItems([gin, lemons, { ...soda, currentQty: 10 }]);
    expect(ranked.map((item) => item.id)).toEqual(["soda", "lemons"]);
  });
});

describe("monthly KPIs", () => {
  const entries: DailyEntry[] = [
    { id: "1", date: "2026-12-01", sales: 120000, guests: 40, purchases: 30000, memo: "" },
    { id: "2", date: "2026-12-02", sales: 80000, guests: 0, purchases: 0, memo: "" },
    { id: "3", date: "2026-11-30", sales: 999999, guests: 10, purchases: 999999, memo: "other month" },
  ];

  it("uses only the selected month and the inventory snapshot", () => {
    const kpis = monthKpis([gin, lemons, soda], entries, "2026-12");
    expect(kpis.sales).toBe(200000);
    expect(kpis.purchases).toBe(30000);
    expect(kpis.guests).toBe(40);
    expect(kpis.openingInventory).toBe(22400 + 4800 + 5760);
    expect(kpis.currentInventory).toBe(15400 + 1200 + 3600);
    expect(kpis.estimatedCogs).toBe(kpis.openingInventory + 30000 - kpis.currentInventory);
    expect(kpis.costRatio).toBeCloseTo(kpis.estimatedCogs / 200000);
    expect(kpis.averageSpend).toBe(5000);
  });

  it("returns a null cost ratio when the month has no sales", () => {
    const kpis = monthKpis([gin], [], "2026-12");
    expect(kpis.sales).toBe(0);
    expect(kpis.costRatio).toBeNull();
    expect(kpis.averageSpend).toBeNull();
  });
});

describe("calendar helpers", () => {
  it("lists every date in a month, including leap Februaries", () => {
    expect(daysInMonth("2026-02")).toHaveLength(28);
    expect(daysInMonth("2024-02")).toHaveLength(29);
    expect(daysInMonth("2026-12")[0]).toBe("2026-12-01");
    expect(daysInMonth("2026-12").at(-1)).toBe("2026-12-31");
  });

  it("shifts months across year boundaries", () => {
    expect(shiftMonth("2026-01", -1)).toBe("2025-12");
    expect(shiftMonth("2026-12", 1)).toBe("2027-01");
  });
});
