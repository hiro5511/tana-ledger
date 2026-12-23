import { describe, expect, it } from "vitest";
import { csvEscape, dailyEntriesCsv, inventoryCsv } from "./csv";
import type { DailyEntry, InventoryItem } from "../types";

describe("csv formula neutralization", () => {
  it("prefixes formula-like strings so spreadsheets do not execute them", () => {
    expect(csvEscape("=SUM(A1)")).toBe("'=SUM(A1)");
    expect(csvEscape("+cmd")).toBe("'+cmd");
    expect(csvEscape("-1+1")).toBe("'-1+1");
    expect(csvEscape("@SUM")).toBe("'@SUM");
    expect(csvEscape("\t=SUM(A1)")).toBe("'\t=SUM(A1)");
    expect(csvEscape("\r=SUM(A1)")).toBe('"\'\r=SUM(A1)"');
    expect(csvEscape("  =SUM(A1)")).toBe("'  =SUM(A1)");
  });

  it("leaves ordinary Japanese and English text unchanged", () => {
    expect(csvEscape("レモンと柑橘")).toBe("レモンと柑橘");
    expect(csvEscape("House gin 700ml")).toBe("House gin 700ml");
    expect(csvEscape("Delivery, wine")).toBe('"Delivery, wine"');
  });

  it("keeps finite numbers numeric, including negatives", () => {
    expect(csvEscape(118000)).toBe("118000");
    expect(csvEscape(5.4)).toBe("5.4");
    expect(csvEscape(-12)).toBe("-12");
    expect(csvEscape(0)).toBe("0");
  });

  it("neutralizes formula-like memos in a daily CSV export", () => {
    const entries: DailyEntry[] = [
      {
        id: "1",
        date: "2026-12-23",
        sales: 118000,
        guests: 39,
        purchases: 28600,
        memo: "=SUM(A1)",
      },
      {
        id: "2",
        date: "2026-12-22",
        sales: 94000,
        guests: 31,
        purchases: 0,
        memo: "レモンと柑橘",
      },
    ];
    const csv = dailyEntriesCsv(entries, "ja");
    expect(csv).toContain("'=SUM(A1)");
    expect(csv).toContain("レモンと柑橘");
    expect(csv).toContain("118000");
    expect(csv).not.toMatch(/(^|,)=SUM\(A1\)/m);
  });

  it("neutralizes formula-like item names in an inventory CSV export", () => {
    const items: InventoryItem[] = [
      {
        id: "gin",
        name: "+cmd",
        category: "liquor",
        unit: "本",
        unitCost: 2800,
        openingQty: 8,
        currentQty: 5.4,
        reorderPoint: 3,
      },
    ];
    const csv = inventoryCsv(
      items,
      "en",
      (category) => category,
      (item) => item.name,
    );
    expect(csv).toContain("'+cmd");
    expect(csv).toContain("2800");
    expect(csv).toContain("5.4");
  });
});
