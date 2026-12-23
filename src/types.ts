export type Locale = "ja" | "en";
export type ThemePreference = "light" | "dark" | "system";
export type TabId = "dashboard" | "daily" | "inventory";

export type InventoryItem = {
  id: string;
  name: string;
  nameEn?: string;
  category: string;
  unit: string;
  unitEn?: string;
  unitCost: number;
  openingQty: number;
  currentQty: number;
  reorderPoint: number;
};

export type DailyEntry = {
  id: string;
  date: string;
  sales: number;
  guests: number;
  purchases: number;
  memo: string;
};

export type LedgerState = {
  version: 1;
  shopName: string;
  shopNameEn?: string;
  isDemo: boolean;
  locale: Locale;
  theme: ThemePreference;
  selectedMonth: string;
  categories: string[];
  items: InventoryItem[];
  entries: DailyEntry[];
};

export type MonthKpis = {
  sales: number;
  purchases: number;
  guests: number;
  openingInventory: number;
  currentInventory: number;
  estimatedCogs: number;
  costRatio: number | null;
  averageSpend: number | null;
};
