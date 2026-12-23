import { describe, expect, it } from "vitest";
import { parseLedger } from "./storage";
import { createBlankState, createDemoState } from "./demoData";

describe("ledger backup parsing", () => {
  it("accepts a demo snapshot", () => {
    const demo = createDemoState({ selectedMonth: "2026-12" });
    const parsed = parseLedger(demo);
    expect(parsed?.isDemo).toBe(true);
    expect(parsed?.items.length).toBeGreaterThan(10);
    expect(parsed?.entries.length).toBeGreaterThan(10);
  });

  it("rejects unknown versions and missing structure", () => {
    expect(parseLedger(null)).toBeNull();
    expect(parseLedger({ version: 2, items: [], entries: [] })).toBeNull();
  });

  it("keeps a blank ledger usable", () => {
    const blank = parseLedger(createBlankState({ selectedMonth: "2026-12" }));
    expect(blank?.items).toEqual([]);
    expect(blank?.entries).toEqual([]);
    expect(blank?.isDemo).toBe(false);
  });
});
