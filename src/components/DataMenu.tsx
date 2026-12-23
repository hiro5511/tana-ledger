import { useRef, useState } from "react";
import { dailyEntriesCsv, downloadText, inventoryCsv } from "../lib/csv";
import { serializeBackup } from "../lib/storage";
import { categoryLabel, itemDisplayName, t } from "../i18n";
import { useStore } from "../store";

type Props = {
  open: boolean;
  onClose: () => void;
};

export function DataMenu({ open, onClose }: Props) {
  const { state, setShopName, setTheme, loadDemo, startBlank, importBackup } = useStore();
  const locale = state.locale;
  const fileRef = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState("");

  if (!open) return null;

  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="sheet" onClick={(event) => event.stopPropagation()} role="dialog" aria-modal="true">
        <h2>{t(locale, "data")}</h2>
        <p className="empty-copy">{t(locale, "dataHint")}</p>
        <label>
          {t(locale, "shopName")}
          <input
            value={state.isDemo ? t(locale, "demoShop") : state.shopName}
            placeholder={t(locale, "shopNamePlaceholder")}
            onChange={(event) => setShopName(event.target.value)}
          />
        </label>
        <fieldset className="theme-set">
          <legend>{t(locale, "theme")}</legend>
          {(["light", "dark", "system"] as const).map((theme) => (
            <label key={theme} className="radio-row">
              <input
                type="radio"
                name="theme"
                checked={state.theme === theme}
                onChange={() => setTheme(theme)}
              />
              {t(locale, theme === "light" ? "themeLight" : theme === "dark" ? "themeDark" : "themeSystem")}
            </label>
          ))}
        </fieldset>
        <div className="stack-btns">
          <button
            type="button"
            className="secondary-btn"
            onClick={() => {
              downloadText("tana-backup.json", serializeBackup(state), "application/json");
            }}
          >
            {t(locale, "exportJson")}
          </button>
          <button type="button" className="secondary-btn" onClick={() => fileRef.current?.click()}>
            {t(locale, "importJson")}
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            hidden
            onChange={async (event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (!file) return;
              try {
                const parsed = JSON.parse(await file.text()) as unknown;
                const ok = importBackup(parsed);
                setMessage(ok ? t(locale, "importOk") : t(locale, "importFailed"));
              } catch {
                setMessage(t(locale, "importFailed"));
              }
            }}
          />
          <button
            type="button"
            className="secondary-btn"
            onClick={() =>
              downloadText(
                `tana-daily-${state.selectedMonth}.csv`,
                `\uFEFF${dailyEntriesCsv(state.entries, locale)}`,
                "text/csv;charset=utf-8",
              )
            }
          >
            {t(locale, "exportDailyCsv")}
          </button>
          <button
            type="button"
            className="secondary-btn"
            onClick={() =>
              downloadText(
                "tana-inventory.csv",
                `\uFEFF${inventoryCsv(
                  state.items,
                  locale,
                  (category) => categoryLabel(locale, category),
                  (item) => itemDisplayName(locale, item),
                )}`,
                "text/csv;charset=utf-8",
              )
            }
          >
            {t(locale, "exportInventoryCsv")}
          </button>
          <button
            type="button"
            className="secondary-btn"
            onClick={() => {
              if (window.confirm(t(locale, "confirmDemo"))) {
                loadDemo();
                onClose();
              }
            }}
          >
            {t(locale, "loadDemo")}
          </button>
          <button
            type="button"
            className="secondary-btn danger"
            onClick={() => {
              if (window.confirm(t(locale, "confirmBlank"))) {
                startBlank();
                onClose();
              }
            }}
          >
            {t(locale, "startBlank")}
          </button>
        </div>
        {message ? (
          <p className="status-line" role="status">
            {message}
          </p>
        ) : null}
        <button type="button" className="text-btn" onClick={onClose}>
          {t(locale, "close")}
        </button>
      </div>
    </div>
  );
}
