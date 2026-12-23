import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { DailyEntry, InventoryItem, LedgerState, Locale, TabId, ThemePreference } from "./types";
import { createBlankState, createDemoState } from "./lib/demoData";
import { loadLedger, parseLedger, saveLedger } from "./lib/storage";
import { createId } from "./lib/ids";

type Store = {
  state: LedgerState;
  tab: TabId;
  setTab: (tab: TabId) => void;
  setLocale: (locale: Locale) => void;
  setTheme: (theme: ThemePreference) => void;
  setMonth: (month: string) => void;
  setShopName: (name: string) => void;
  upsertEntry: (entry: Omit<DailyEntry, "id"> & { id?: string }) => void;
  deleteEntry: (id: string) => void;
  upsertItem: (item: Omit<InventoryItem, "id"> & { id?: string }) => void;
  deleteItem: (id: string) => void;
  adjustQty: (id: string, delta: number) => void;
  setCurrentQty: (id: string, qty: number) => void;
  addCategory: (name: string) => void;
  loadDemo: () => void;
  startBlank: () => void;
  replaceState: (next: LedgerState) => void;
  importBackup: (raw: unknown) => boolean;
};

const StoreContext = createContext<Store | null>(null);

function applyTheme(theme: ThemePreference) {
  const dark =
    theme === "dark" ||
    (theme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  document.documentElement.style.colorScheme = dark ? "dark" : "light";
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<LedgerState>(() => loadLedger());
  const [tab, setTab] = useState<TabId>("dashboard");

  useEffect(() => {
    saveLedger(state);
    document.documentElement.lang = state.locale;
    applyTheme(state.theme);
  }, [state]);

  useEffect(() => {
    if (state.theme !== "system") return;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => applyTheme("system");
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [state.theme]);

  const patch = useCallback((updater: (prev: LedgerState) => LedgerState) => {
    setState((prev) => updater(prev));
  }, []);

  const value = useMemo<Store>(
    () => ({
      state,
      tab,
      setTab,
      setLocale: (locale) => patch((prev) => ({ ...prev, locale })),
      setTheme: (theme) => patch((prev) => ({ ...prev, theme })),
      setMonth: (selectedMonth) => patch((prev) => ({ ...prev, selectedMonth })),
      setShopName: (shopName) => patch((prev) => ({ ...prev, shopName, isDemo: false, shopNameEn: undefined })),
      upsertEntry: (entry) =>
        patch((prev) => {
          const next: DailyEntry = {
            id: entry.id ?? createId("entry"),
            date: entry.date,
            sales: Math.max(0, Math.round(entry.sales)),
            guests: Math.max(0, Math.round(entry.guests)),
            purchases: Math.max(0, Math.round(entry.purchases)),
            memo: entry.memo.trim(),
          };
          const withoutSameDay = prev.entries.filter(
            (existing) => existing.id !== next.id && existing.date !== next.date,
          );
          return { ...prev, isDemo: prev.isDemo, entries: [...withoutSameDay, next] };
        }),
      deleteEntry: (id) => patch((prev) => ({ ...prev, entries: prev.entries.filter((entry) => entry.id !== id) })),
      upsertItem: (item) =>
        patch((prev) => {
          const next: InventoryItem = {
            id: item.id ?? createId("item"),
            name: item.name.trim(),
            nameEn: item.nameEn,
            category: item.category,
            unit: item.unit.trim(),
            unitEn: item.unitEn,
            unitCost: Math.max(0, Math.round(item.unitCost)),
            openingQty: Math.max(0, item.openingQty),
            currentQty: Math.max(0, item.currentQty),
            reorderPoint: Math.max(0, item.reorderPoint),
          };
          const exists = prev.items.some((existing) => existing.id === next.id);
          const categories = prev.categories.includes(next.category)
            ? prev.categories
            : [...prev.categories, next.category];
          return {
            ...prev,
            categories,
            items: exists
              ? prev.items.map((existing) => (existing.id === next.id ? next : existing))
              : [...prev.items, next],
          };
        }),
      deleteItem: (id) => patch((prev) => ({ ...prev, items: prev.items.filter((item) => item.id !== id) })),
      adjustQty: (id, delta) =>
        patch((prev) => ({
          ...prev,
          items: prev.items.map((item) =>
            item.id === id ? { ...item, currentQty: Math.max(0, Math.round((item.currentQty + delta) * 100) / 100) } : item,
          ),
        })),
      setCurrentQty: (id, qty) =>
        patch((prev) => ({
          ...prev,
          items: prev.items.map((item) =>
            item.id === id ? { ...item, currentQty: Math.max(0, qty) } : item,
          ),
        })),
      addCategory: (name) =>
        patch((prev) => {
          const category = name.trim();
          if (!category || prev.categories.includes(category)) return prev;
          return { ...prev, categories: [...prev.categories, category] };
        }),
      loadDemo: () =>
        setState((prev) =>
          createDemoState({
            locale: prev.locale,
            theme: prev.theme,
            selectedMonth: prev.selectedMonth,
          }),
        ),
      startBlank: () =>
        setState((prev) =>
          createBlankState({
            locale: prev.locale,
            theme: prev.theme,
            selectedMonth: prev.selectedMonth,
          }),
        ),
      replaceState: (next) => setState(next),
      importBackup: (raw) => {
        const parsed = parseLedger(raw);
        if (!parsed) return false;
        setState((prev) => ({ ...parsed, locale: prev.locale, theme: prev.theme }));
        return true;
      },
    }),
    [patch, state, tab],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): Store {
  const store = useContext(StoreContext);
  if (!store) throw new Error("StoreProvider is missing");
  return store;
}
