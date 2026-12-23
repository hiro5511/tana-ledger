import type { DailyEntry, InventoryItem, LedgerState } from "../types";
import { currentMonth } from "./calculations";

export const DEMO_CATEGORIES = ["liquor", "beerWine", "softDrinks", "food"] as const;

const DEMO_ITEMS: InventoryItem[] = [
  { id: "demo_gin", name: "ハウスジン 700ml", nameEn: "House gin 700ml", category: "liquor", unit: "本", unitEn: "btl", unitCost: 2800, openingQty: 14, currentQty: 5.4, reorderPoint: 3 },
  { id: "demo_whisky", name: "ハウスウイスキー 700ml", nameEn: "House whisky 700ml", category: "liquor", unit: "本", unitEn: "btl", unitCost: 3400, openingQty: 12, currentQty: 3.8, reorderPoint: 2 },
  { id: "demo_vodka", name: "ウォッカ 700ml", nameEn: "Vodka 700ml", category: "liquor", unit: "本", unitEn: "btl", unitCost: 1800, openingQty: 10, currentQty: 2.2, reorderPoint: 2 },
  { id: "demo_vermouth", name: "ドライベルモット", nameEn: "Dry vermouth", category: "liquor", unit: "本", unitEn: "btl", unitCost: 1600, openingQty: 8, currentQty: 1.5, reorderPoint: 2 },
  { id: "demo_bitter", name: "ビターリキュール", nameEn: "Bitter liqueur", category: "liquor", unit: "本", unitEn: "btl", unitCost: 2400, openingQty: 6, currentQty: 2.1, reorderPoint: 1 },
  { id: "demo_lager", name: "ハウスラガー", nameEn: "House lager", category: "beerWine", unit: "本", unitEn: "btl", unitCost: 280, openingQty: 96, currentQty: 18, reorderPoint: 24 },
  { id: "demo_ale", name: "ペールエール", nameEn: "Pale ale", category: "beerWine", unit: "本", unitEn: "btl", unitCost: 320, openingQty: 72, currentQty: 14, reorderPoint: 12 },
  { id: "demo_red", name: "ハウス赤ワイン", nameEn: "House red wine", category: "beerWine", unit: "本", unitEn: "btl", unitCost: 1400, openingQty: 30, currentQty: 9, reorderPoint: 6 },
  { id: "demo_white", name: "ハウス白ワイン", nameEn: "House white wine", category: "beerWine", unit: "本", unitEn: "btl", unitCost: 1300, openingQty: 28, currentQty: 8, reorderPoint: 6 },
  { id: "demo_sparkling", name: "スパークリング", nameEn: "Sparkling wine", category: "beerWine", unit: "本", unitEn: "btl", unitCost: 1800, openingQty: 16, currentQty: 5, reorderPoint: 4 },
  { id: "demo_tonic", name: "トニックウォーター", nameEn: "Tonic water", category: "softDrinks", unit: "本", unitEn: "btl", unitCost: 180, openingQty: 96, currentQty: 16, reorderPoint: 24 },
  { id: "demo_soda", name: "ソーダ", nameEn: "Soda water", category: "softDrinks", unit: "本", unitEn: "btl", unitCost: 120, openingQty: 96, currentQty: 28, reorderPoint: 24 },
  { id: "demo_oj", name: "オレンジジュース", nameEn: "Orange juice", category: "softDrinks", unit: "本", unitEn: "btl", unitCost: 400, openingQty: 24, currentQty: 5, reorderPoint: 6 },
  { id: "demo_cola", name: "コーラ", nameEn: "Cola", category: "softDrinks", unit: "本", unitEn: "btl", unitCost: 140, openingQty: 72, currentQty: 11, reorderPoint: 18 },
  { id: "demo_lemon", name: "レモン", nameEn: "Lemons", category: "food", unit: "kg", unitEn: "kg", unitCost: 600, openingQty: 18, currentQty: 2.4, reorderPoint: 3 },
  { id: "demo_chicken", name: "鶏もも肉", nameEn: "Chicken thigh", category: "food", unit: "kg", unitEn: "kg", unitCost: 980, openingQty: 28, currentQty: 3.5, reorderPoint: 4 },
  { id: "demo_potato", name: "じゃがいも", nameEn: "Potatoes", category: "food", unit: "kg", unitEn: "kg", unitCost: 280, openingQty: 30, currentQty: 6, reorderPoint: 5 },
  { id: "demo_oil", name: "オリーブオイル", nameEn: "Olive oil", category: "food", unit: "L", unitEn: "L", unitCost: 1600, openingQty: 8, currentQty: 2.2, reorderPoint: 2 },
  { id: "demo_pasta", name: "パスタ乾麺", nameEn: "Dried pasta", category: "food", unit: "kg", unitEn: "kg", unitCost: 450, openingQty: 16, currentQty: 4.5, reorderPoint: 3 },
];

function demoEntries(month: string): DailyEntry[] {
  const rows: Array<[string, number, number, number, string]> = [
    ["01", 98000, 32, 0, ""],
    ["02", 112000, 38, 86400, "酒類と野菜の納品"],
    ["03", 86000, 29, 0, ""],
    ["04", 134000, 44, 0, "金曜の夜"],
    ["05", 156000, 51, 42800, "ビール追加"],
    ["06", 142000, 47, 0, ""],
    ["08", 91000, 30, 0, "月曜は短時間営業"],
    ["09", 108000, 36, 51200, "ワイン納品"],
    ["10", 99000, 33, 0, ""],
    ["11", 121000, 40, 0, ""],
    ["12", 148000, 49, 37600, "ソフトドリンク補充"],
    ["13", 139000, 46, 0, ""],
    ["15", 87000, 28, 0, "雨の日"],
    ["16", 115000, 37, 62400, "食材まとめ買い"],
    ["17", 104000, 34, 0, ""],
    ["18", 128000, 42, 0, ""],
    ["19", 161000, 53, 44800, "週末前の酒類"],
    ["20", 173000, 58, 0, "貸切あり"],
    ["22", 94000, 31, 0, ""],
    ["23", 118000, 39, 28600, "レモンと柑橘"],
  ];

  return rows.map(([day, sales, guests, purchases, memo]) => ({
    id: `demo_entry_${month}_${day}`,
    date: `${month}-${day}`,
    sales,
    guests,
    purchases,
    memo,
  }));
}

export function createDemoState(partial?: Partial<LedgerState>): LedgerState {
  const month = partial?.selectedMonth ?? currentMonth();
  return {
    version: 1,
    shopName: "灯台ビストロ（架空）",
    shopNameEn: "Lighthouse Bistro (fictional)",
    isDemo: true,
    locale: partial?.locale ?? "ja",
    theme: partial?.theme ?? "system",
    selectedMonth: month,
    categories: [...DEMO_CATEGORIES],
    items: DEMO_ITEMS.map((item) => ({ ...item })),
    entries: demoEntries(month),
  };
}

export function createBlankState(partial?: Partial<LedgerState>): LedgerState {
  return {
    version: 1,
    shopName: "",
    isDemo: false,
    locale: partial?.locale ?? "ja",
    theme: partial?.theme ?? "system",
    selectedMonth: partial?.selectedMonth ?? currentMonth(),
    categories: [...DEMO_CATEGORIES],
    items: [],
    entries: [],
  };
}
