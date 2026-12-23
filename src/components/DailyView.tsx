import { useEffect, useMemo, useState, type FormEvent } from "react";
import { entriesInMonth, todayIso } from "../lib/calculations";
import { formatDay, formatYen, parseLooseNumber } from "../lib/format";
import { t } from "../i18n";
import { useStore } from "../store";
import type { DailyEntry } from "../types";
import { MonthBar } from "./MonthBar";

function defaultDate(month: string) {
  return todayIso().startsWith(month) ? todayIso() : `${month}-01`;
}

function formFromEntry(entry: DailyEntry) {
  return {
    id: entry.id,
    date: entry.date,
    sales: String(entry.sales),
    guests: String(entry.guests),
    purchases: String(entry.purchases),
    memo: entry.memo,
  };
}

function emptyForm(month: string, date = defaultDate(month)) {
  return {
    id: "",
    date,
    sales: "",
    guests: "",
    purchases: "",
    memo: "",
  };
}

export function DailyView() {
  const { state, upsertEntry, deleteEntry } = useStore();
  const locale = state.locale;
  const [form, setForm] = useState(() => {
    const date = defaultDate(state.selectedMonth);
    const existing = state.entries.find((entry) => entry.date === date);
    return existing ? formFromEntry(existing) : emptyForm(state.selectedMonth, date);
  });
  const monthEntries = useMemo(
    () => entriesInMonth(state.entries, state.selectedMonth).slice().reverse(),
    [state.entries, state.selectedMonth],
  );
  const existingForDate = state.entries.find((entry) => entry.date === form.date);

  useEffect(() => {
    const date = defaultDate(state.selectedMonth);
    const existing = state.entries.find((entry) => entry.date === date);
    setForm(existing ? formFromEntry(existing) : emptyForm(state.selectedMonth, date));
  }, [state.selectedMonth]);

  function fill(entry: DailyEntry) {
    setForm(formFromEntry(entry));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function onDateChange(date: string) {
    const existing = state.entries.find((entry) => entry.date === date);
    setForm(existing ? formFromEntry(existing) : emptyForm(state.selectedMonth, date));
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    const next = {
      id: form.id || existingForDate?.id || "",
      date: form.date,
      sales: String(Math.max(0, Math.round(parseLooseNumber(form.sales)))),
      guests: String(Math.max(0, Math.round(parseLooseNumber(form.guests)))),
      purchases: String(Math.max(0, Math.round(parseLooseNumber(form.purchases)))),
      memo: form.memo.trim(),
    };
    upsertEntry({
      id: next.id || undefined,
      date: next.date,
      sales: Number(next.sales),
      guests: Number(next.guests),
      purchases: Number(next.purchases),
      memo: next.memo,
    });
    setForm({ ...next, id: next.id || form.id });
  }

  return (
    <div className="view">
      <MonthBar />
      <form className="entry-form" onSubmit={onSubmit}>
        <h2>{t(locale, "dailyFormTitle")}</h2>
        <label>
          {t(locale, "date")}
          <input
            type="date"
            required
            value={form.date}
            onChange={(event) => onDateChange(event.target.value)}
          />
        </label>
        <div className="form-row">
          <label>
            {t(locale, "sales")}
            <input
              inputMode="numeric"
              autoComplete="off"
              value={form.sales}
              onChange={(event) => setForm((prev) => ({ ...prev, sales: event.target.value }))}
              placeholder="0"
            />
          </label>
          <label>
            {t(locale, "guestCount")}
            <input
              inputMode="numeric"
              autoComplete="off"
              value={form.guests}
              onChange={(event) => setForm((prev) => ({ ...prev, guests: event.target.value }))}
              placeholder="0"
            />
          </label>
        </div>
        <label>
          {t(locale, "purchases")}
          <input
            inputMode="numeric"
            autoComplete="off"
            value={form.purchases}
            onChange={(event) => setForm((prev) => ({ ...prev, purchases: event.target.value }))}
            placeholder="0"
          />
        </label>
        <label>
          {t(locale, "memo")}
          <input
            value={form.memo}
            onChange={(event) => setForm((prev) => ({ ...prev, memo: event.target.value }))}
            placeholder={locale === "ja" ? "納品や貸切など…" : "Delivery, private booking…"}
          />
        </label>
        {existingForDate ? <p className="empty-copy">{t(locale, "existingDayHint")}</p> : null}
        <button type="submit" className="primary-btn">
          {form.id || existingForDate ? t(locale, "updateEntry") : t(locale, "saveEntry")}
        </button>
      </form>

      <section>
        <div className="section-head">
          <h2>{t(locale, "dailyList")}</h2>
        </div>
        {monthEntries.length === 0 ? (
          <p className="empty-copy">{t(locale, "dailyEmpty")}</p>
        ) : (
          <ul className="entry-list">
            {monthEntries.map((entry) => (
              <li key={entry.id}>
                <div className="entry-main">
                  <strong>{formatDay(entry.date, locale)}</strong>
                  <p>
                    {t(locale, "chartSales")} {formatYen(entry.sales, locale)} · {entry.guests}{" "}
                    {t(locale, "guests")}
                  </p>
                  <p>
                    {t(locale, "chartPurchases")} {formatYen(entry.purchases, locale)}
                    {entry.memo ? ` · ${entry.memo}` : ""}
                  </p>
                </div>
                <div className="entry-actions">
                  <button type="button" className="text-btn" onClick={() => fill(entry)}>
                    {t(locale, "edit")}
                  </button>
                  <button
                    type="button"
                    className="text-btn danger"
                    onClick={() => {
                      if (window.confirm(t(locale, "confirmDeleteEntry"))) deleteEntry(entry.id);
                    }}
                  >
                    {t(locale, "delete")}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
