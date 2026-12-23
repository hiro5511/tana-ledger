import { useMemo, useState, type FormEvent } from "react";
import { Minus, Plus } from "lucide-react";
import { inventoryValue, isLowStock, lineValue } from "../lib/calculations";
import { formatQty, formatYen, parseLooseNumber } from "../lib/format";
import { categoryLabel, itemDisplayName, itemDisplayUnit, t } from "../i18n";
import { useStore } from "../store";
import type { InventoryItem } from "../types";

type Draft = {
  id?: string;
  name: string;
  category: string;
  unit: string;
  unitCost: string;
  openingQty: string;
  currentQty: string;
  reorderPoint: string;
};

function emptyDraft(category: string): Draft {
  return {
    name: "",
    category,
    unit: "",
    unitCost: "",
    openingQty: "0",
    currentQty: "0",
    reorderPoint: "0",
  };
}

export function InventoryView() {
  const { state, adjustQty, setCurrentQty, upsertItem, deleteItem } = useStore();
  const locale = state.locale;
  const [category, setCategory] = useState("all");
  const [query, setQuery] = useState("");
  const [draft, setDraft] = useState<Draft | null>(null);
  const [qtyDrafts, setQtyDrafts] = useState<Record<string, string>>({});

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.items.filter((item) => {
      if (category !== "all" && item.category !== category) return false;
      if (!q) return true;
      const names = `${item.name} ${item.nameEn ?? ""}`.toLowerCase();
      return names.includes(q);
    });
  }, [category, query, state.items]);

  const total = inventoryValue(state.items, "currentQty");

  function openEdit(item: InventoryItem) {
    setDraft({
      id: item.id,
      name: itemDisplayName(locale, item),
      category: item.category,
      unit: item.unit,
      unitCost: String(item.unitCost),
      openingQty: String(item.openingQty),
      currentQty: String(item.currentQty),
      reorderPoint: String(item.reorderPoint),
    });
  }

  function onSave(event: FormEvent) {
    event.preventDefault();
    if (!draft || !draft.name.trim()) return;
    const existing = state.items.find((item) => item.id === draft.id);
    upsertItem({
      id: draft.id,
      name: locale === "ja" || !existing ? draft.name.trim() : existing.name,
      nameEn: locale === "en" ? draft.name.trim() : existing?.nameEn,
      category: draft.category,
      unit: draft.unit,
      unitCost: parseLooseNumber(draft.unitCost),
      openingQty: parseLooseNumber(draft.openingQty),
      currentQty: parseLooseNumber(draft.currentQty),
      reorderPoint: parseLooseNumber(draft.reorderPoint),
    });
    setDraft(null);
  }

  return (
    <div className="view inventory-view">
      <div className="inventory-total">
        <p>{t(locale, "inventoryTotal")}</p>
        <strong>{formatYen(total, locale)}</strong>
      </div>

      <div className="inventory-toolbar">
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={t(locale, "searchItems")}
          aria-label={t(locale, "searchItems")}
        />
        <button
          type="button"
          className="primary-btn"
          onClick={() => setDraft(emptyDraft(state.categories[0] ?? "food"))}
        >
          {t(locale, "addItem")}
        </button>
      </div>

      <div className="chip-row" role="tablist" aria-label={t(locale, "category")}>
        <button
          type="button"
          className={category === "all" ? "is-active" : ""}
          onClick={() => setCategory("all")}
        >
          {t(locale, "allCategories")}
        </button>
        {state.categories.map((id) => (
          <button
            key={id}
            type="button"
            className={category === id ? "is-active" : ""}
            onClick={() => setCategory(id)}
          >
            {categoryLabel(locale, id)}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <p className="empty-copy">
          {state.items.length === 0 ? t(locale, "inventoryEmpty") : t(locale, "searchEmpty")}
        </p>
      ) : (
        <ul className="stock-list">
          {visible.map((item) => {
            const low = isLowStock(item);
            return (
              <li key={item.id} className={low ? "is-low" : ""}>
                <div className="stock-head">
                  <div>
                    <strong>{itemDisplayName(locale, item)}</strong>
                    <span>
                      {categoryLabel(locale, item.category)}
                      {itemDisplayUnit(locale, item) ? ` · ${itemDisplayUnit(locale, item)}` : ""}
                    </span>
                  </div>
                  <p className="stock-value">{formatYen(lineValue(item.currentQty, item.unitCost), locale)}</p>
                </div>
                <p className="stock-meta">
                  {t(locale, "unitCost")} {formatYen(item.unitCost, locale)} · {t(locale, "openingQty")}{" "}
                  {formatQty(item.openingQty, locale)} · {t(locale, "reorderPoint")}{" "}
                  {formatQty(item.reorderPoint, locale)}
                </p>
                <div className="qty-row">
                  <button
                    type="button"
                    className="qty-btn"
                    aria-label={`${t(locale, "decrease")} ${itemDisplayName(locale, item)}`}
                    onClick={() => {
                      setQtyDrafts((prev) => {
                        const next = { ...prev };
                        delete next[item.id];
                        return next;
                      });
                      adjustQty(item.id, -1);
                    }}
                  >
                    <Minus size={22} />
                  </button>
                  <input
                    className="qty-input"
                    inputMode="decimal"
                    aria-label={`${t(locale, "currentQty")} ${itemDisplayName(locale, item)}`}
                    value={qtyDrafts[item.id] ?? String(item.currentQty)}
                    onChange={(event) => {
                      const raw = event.target.value;
                      setQtyDrafts((prev) => ({ ...prev, [item.id]: raw }));
                      if (raw.trim() === "" || raw.endsWith(".")) return;
                      setCurrentQty(item.id, parseLooseNumber(raw));
                    }}
                    onBlur={() => {
                      const raw = qtyDrafts[item.id];
                      if (raw !== undefined) setCurrentQty(item.id, parseLooseNumber(raw));
                      setQtyDrafts((prev) => {
                        const next = { ...prev };
                        delete next[item.id];
                        return next;
                      });
                    }}
                  />
                  <button
                    type="button"
                    className="qty-btn"
                    aria-label={`${t(locale, "increase")} ${itemDisplayName(locale, item)}`}
                    onClick={() => {
                      setQtyDrafts((prev) => {
                        const next = { ...prev };
                        delete next[item.id];
                        return next;
                      });
                      adjustQty(item.id, 1);
                    }}
                  >
                    <Plus size={22} />
                  </button>
                </div>
                <div className="stock-actions">
                  {low ? <span className="low-flag">{t(locale, "lowStock")}</span> : <span />}
                  <div>
                    <button type="button" className="text-btn" onClick={() => openEdit(item)}>
                      {t(locale, "edit")}
                    </button>
                    <button
                      type="button"
                      className="text-btn danger"
                      onClick={() => {
                        if (window.confirm(t(locale, "confirmDeleteItem"))) deleteItem(item.id);
                      }}
                    >
                      {t(locale, "delete")}
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {draft ? (
        <div className="sheet-backdrop" onClick={() => setDraft(null)}>
          <form
            className="sheet"
            onClick={(event) => event.stopPropagation()}
            onSubmit={onSave}
          >
            <h2>{draft.id ? t(locale, "editItem") : t(locale, "addItem")}</h2>
            <label>
              {t(locale, "itemName")}
              <input
                required
                value={draft.name}
                onChange={(event) => setDraft({ ...draft, name: event.target.value })}
              />
            </label>
            <label>
              {t(locale, "category")}
              <select
                value={draft.category}
                onChange={(event) => setDraft({ ...draft, category: event.target.value })}
              >
                {state.categories.map((id) => (
                  <option key={id} value={id}>
                    {categoryLabel(locale, id)}
                  </option>
                ))}
              </select>
            </label>
            <div className="form-row">
              <label>
                {t(locale, "unit")}
                <input
                  value={draft.unit}
                  onChange={(event) => setDraft({ ...draft, unit: event.target.value })}
                />
              </label>
              <label>
                {t(locale, "unitCost")}
                <input
                  inputMode="numeric"
                  value={draft.unitCost}
                  onChange={(event) => setDraft({ ...draft, unitCost: event.target.value })}
                />
              </label>
            </div>
            <div className="form-row">
              <label>
                {t(locale, "openingQty")}
                <input
                  inputMode="decimal"
                  value={draft.openingQty}
                  onChange={(event) => setDraft({ ...draft, openingQty: event.target.value })}
                />
              </label>
              <label>
                {t(locale, "reorderPoint")}
                <input
                  inputMode="decimal"
                  value={draft.reorderPoint}
                  onChange={(event) => setDraft({ ...draft, reorderPoint: event.target.value })}
                />
              </label>
            </div>
            <label>
              {t(locale, "currentQty")}
              <input
                inputMode="decimal"
                value={draft.currentQty}
                onChange={(event) => setDraft({ ...draft, currentQty: event.target.value })}
              />
            </label>
            <div className="sheet-actions">
              <button type="button" className="text-btn" onClick={() => setDraft(null)}>
                {t(locale, "cancel")}
              </button>
              <button type="submit" className="primary-btn">
                {t(locale, "saveItem")}
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  );
}
