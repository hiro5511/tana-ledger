import { ClipboardList, LayoutDashboard, NotebookPen } from "lucide-react";
import { t } from "../i18n";
import { useStore } from "../store";
import type { TabId } from "../types";

const TABS: Array<{ id: TabId; icon: typeof LayoutDashboard; key: "tabDashboard" | "tabDaily" | "tabInventory" }> = [
  { id: "dashboard", icon: LayoutDashboard, key: "tabDashboard" },
  { id: "daily", icon: NotebookPen, key: "tabDaily" },
  { id: "inventory", icon: ClipboardList, key: "tabInventory" },
];

export function BottomNav() {
  const { state, tab, setTab } = useStore();

  return (
    <nav className="bottom-nav" aria-label={t(state.locale, "appName")}>
      {TABS.map(({ id, icon: Icon, key }) => (
        <button
          key={id}
          type="button"
          className={tab === id ? "is-active" : ""}
          onClick={() => setTab(id)}
          aria-current={tab === id ? "page" : undefined}
        >
          <Icon size={22} />
          <span>{t(state.locale, key)}</span>
        </button>
      ))}
    </nav>
  );
}
