import { useEffect, useRef } from "react";
import { daysInMonth, entriesInMonth, todayIso } from "../lib/calculations";
import { formatYen } from "../lib/format";
import { t } from "../i18n";
import type { DailyEntry, Locale } from "../types";

type Props = {
  entries: DailyEntry[];
  month: string;
  locale: Locale;
};

export function SalesChart({ entries, month, locale }: Props) {
  const scroller = useRef<HTMLDivElement>(null);
  const days = daysInMonth(month);
  const byDate = new Map(entriesInMonth(entries, month).map((entry) => [entry.date, entry]));
  const points = days.map((date) => {
    const entry = byDate.get(date);
    return {
      date,
      day: Number(date.slice(-2)),
      sales: entry?.sales ?? 0,
      purchases: entry?.purchases ?? 0,
    };
  });
  const max = Math.max(1, ...points.map((point) => Math.max(point.sales, point.purchases)));
  const width = Math.max(640, days.length * 22);
  const height = 180;
  const padX = 8;
  const padTop = 12;
  const padBottom = 28;
  const innerH = height - padTop - padBottom;
  const groupW = (width - padX * 2) / days.length;
  const barW = Math.max(4, groupW * 0.32);

  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const monthEntries = entriesInMonth(entries, month);
    const focusDate = todayIso().startsWith(month)
      ? todayIso()
      : (monthEntries.at(-1)?.date ?? days.at(-1));
    const index = Math.max(0, days.indexOf(focusDate ?? ""));
    const target = Math.max(0, (index + 1) * groupW - el.clientWidth + 24);
    el.scrollLeft = target;
  }, [month]);

  return (
    <section className="chart-block">
      <div className="section-head">
        <h2>{t(locale, "chartTitle")}</h2>
        <ul className="chart-legend">
          <li>
            <span className="swatch sales" />
            {t(locale, "chartSales")}
          </li>
          <li>
            <span className="swatch purchases" />
            {t(locale, "chartPurchases")}
          </li>
        </ul>
      </div>
      <div className="chart-scroll" ref={scroller}>
        <svg
          className="sales-chart"
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label={t(locale, "chartTitle")}
        >
          {points.map((point, index) => {
            const x = padX + index * groupW;
            const salesH = (point.sales / max) * innerH;
            const purchasesH = (point.purchases / max) * innerH;
            return (
              <g key={point.date}>
                <rect
                  className="bar-sales"
                  x={x + groupW * 0.12}
                  y={padTop + innerH - salesH}
                  width={barW}
                  height={salesH}
                >
                  <title>
                    {point.date} {t(locale, "chartSales")} {formatYen(point.sales, locale)}
                  </title>
                </rect>
                <rect
                  className="bar-purchases"
                  x={x + groupW * 0.12 + barW + 2}
                  y={padTop + innerH - purchasesH}
                  width={barW}
                  height={purchasesH}
                >
                  <title>
                    {point.date} {t(locale, "chartPurchases")} {formatYen(point.purchases, locale)}
                  </title>
                </rect>
                {point.day === 1 || point.day % 5 === 0 || point.day === days.length ? (
                  <text className="chart-day" x={x + groupW / 2} y={height - 8} textAnchor="middle">
                    {point.day}
                  </text>
                ) : null}
              </g>
            );
          })}
        </svg>
      </div>
      <p className="chart-hint">{t(locale, "chartScrollHint")}</p>
    </section>
  );
}
