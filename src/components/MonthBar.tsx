import { ChevronLeft, ChevronRight } from "lucide-react";
import { t } from "../i18n";
import { formatMonth } from "../lib/format";
import { shiftMonth } from "../lib/calculations";
import { useStore } from "../store";

export function MonthBar() {
  const { state, setMonth } = useStore();
  const locale = state.locale;

  return (
    <div className="month-bar">
      <button
        type="button"
        className="icon-btn"
        aria-label={t(locale, "previousMonth")}
        onClick={() => setMonth(shiftMonth(state.selectedMonth, -1))}
      >
        <ChevronLeft size={22} />
      </button>
      <p className="month-label">{formatMonth(state.selectedMonth, locale)}</p>
      <button
        type="button"
        className="icon-btn"
        aria-label={t(locale, "nextMonth")}
        onClick={() => setMonth(shiftMonth(state.selectedMonth, 1))}
      >
        <ChevronRight size={22} />
      </button>
    </div>
  );
}
