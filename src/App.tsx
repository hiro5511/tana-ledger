import { useState } from "react";
import { BottomNav } from "./components/BottomNav";
import { DailyView } from "./components/DailyView";
import { Dashboard } from "./components/Dashboard";
import { DataMenu } from "./components/DataMenu";
import { Header } from "./components/Header";
import { InventoryView } from "./components/InventoryView";
import { t } from "./i18n";
import { StoreProvider, useStore } from "./store";

function Shell() {
  const { state, tab } = useStore();
  const [dataOpen, setDataOpen] = useState(false);

  return (
    <div className="app-shell">
      <Header onOpenData={() => setDataOpen(true)} />
      {state.isDemo ? <p className="demo-banner">{t(state.locale, "demoBanner")}</p> : null}
      <main>
        {tab === "dashboard" ? <Dashboard /> : null}
        {tab === "daily" ? <DailyView /> : null}
        {tab === "inventory" ? <InventoryView /> : null}
      </main>
      <BottomNav />
      <DataMenu open={dataOpen} onClose={() => setDataOpen(false)} />
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <Shell />
    </StoreProvider>
  );
}
