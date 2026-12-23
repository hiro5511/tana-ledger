import { monthKpis, lowStockItems } from "../lib/calculations";
import { formatPercent, formatQty, formatYen } from "../lib/format";
import { categoryLabel, itemDisplayName, itemDisplayUnit, t } from "../i18n";
import { useStore } from "../store";
import { MonthBar } from "./MonthBar";
import { SalesChart } from "./SalesChart";

export function Dashboard() {
  const { state } = useStore();
  const locale = state.locale;
  const kpis = monthKpis(state.items, state.entries, state.selectedMonth);
  const alerts = lowStockItems(state.items);

  return (
    <div className="view">
      <MonthBar />

      <section className="ratio-hero">
        <p className="ratio-label">{t(locale, "costRatio")}</p>
        <p className="ratio-value">{formatPercent(kpis.costRatio, locale)}</p>
        <p className="ratio-formula">{t(locale, "formula")}</p>
        <p className="ratio-hint">
          {kpis.costRatio === null ? t(locale, "noSales") : t(locale, "formulaHint")}
        </p>
        <dl className="ratio-breakdown">
          <div>
            <dt>{t(locale, "openingInventory")}</dt>
            <dd>{formatYen(kpis.openingInventory, locale)}</dd>
          </div>
          <div>
            <dt>{t(locale, "monthPurchases")}</dt>
            <dd>{formatYen(kpis.purchases, locale)}</dd>
          </div>
          <div>
            <dt>{t(locale, "inventoryValue")}</dt>
            <dd>{formatYen(kpis.currentInventory, locale)}</dd>
          </div>
          <div>
            <dt>{t(locale, "estimatedCogs")}</dt>
            <dd>{formatYen(kpis.estimatedCogs, locale)}</dd>
          </div>
        </dl>
      </section>

      <section className="kpi-grid" aria-label={t(locale, "tabDashboard")}>
        <article>
          <h2>{t(locale, "monthSales")}</h2>
          <p>{formatYen(kpis.sales, locale)}</p>
        </article>
        <article>
          <h2>{t(locale, "monthPurchases")}</h2>
          <p>{formatYen(kpis.purchases, locale)}</p>
        </article>
        <article>
          <h2>{t(locale, "inventoryValue")}</h2>
          <p>{formatYen(kpis.currentInventory, locale)}</p>
        </article>
        <article>
          <h2>{t(locale, "avgSpend")}</h2>
          <p>{kpis.averageSpend === null ? "—" : formatYen(kpis.averageSpend, locale)}</p>
          <span>
            {kpis.guests} {t(locale, "guests")}
          </span>
        </article>
      </section>

      <SalesChart entries={state.entries} month={state.selectedMonth} locale={locale} />

      <section className="alert-block">
        <div className="section-head">
          <h2>{t(locale, "lowStock")}</h2>
          <span className="count-pill">{alerts.length}</span>
        </div>
        {alerts.length === 0 ? (
          <p className="empty-copy">{t(locale, "lowStockEmpty")}</p>
        ) : (
          <ul className="alert-list">
            {alerts.map((item) => (
              <li key={item.id}>
                <div>
                  <strong>{itemDisplayName(locale, item)}</strong>
                  <span>{categoryLabel(locale, item.category)}</span>
                </div>
                <p>
                  {t(locale, "currentQty")} {formatQty(item.currentQty, locale)}
                  {itemDisplayUnit(locale, item)} · {t(locale, "reorderAt")} {formatQty(item.reorderPoint, locale)}
                  {itemDisplayUnit(locale, item)}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
