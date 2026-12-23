import { Database, Moon, Sun } from "lucide-react";
import { shopDisplayName, t } from "../i18n";
import { useStore } from "../store";

type Props = {
  onOpenData: () => void;
};

export function Header({ onOpenData }: Props) {
  const { state, setLocale, setTheme } = useStore();
  const locale = state.locale;
  const shop = shopDisplayName(locale, state.shopName, state.shopNameEn, state.isDemo);

  return (
    <header className="app-header">
      <div className="brand-block">
        <p className="brand-kicker">{t(locale, "appNameEn")}</p>
        <h1 className="brand-name">{t(locale, "appName")}</h1>
        {shop ? <p className="shop-name">{shop}</p> : null}
      </div>
      <div className="header-actions">
        <div className="lang-toggle" role="group" aria-label={t(locale, "language")}>
          <button
            type="button"
            className={locale === "ja" ? "is-active" : ""}
            onClick={() => setLocale("ja")}
            aria-pressed={locale === "ja"}
          >
            JA
          </button>
          <button
            type="button"
            className={locale === "en" ? "is-active" : ""}
            onClick={() => setLocale("en")}
            aria-pressed={locale === "en"}
          >
            EN
          </button>
        </div>
        <button
          type="button"
          className="icon-btn"
          onClick={() => setTheme(state.theme === "dark" ? "light" : "dark")}
          aria-label={t(locale, "theme")}
        >
          {state.theme === "dark" ? <Sun size={20} /> : <Moon size={20} />}
        </button>
        <button type="button" className="icon-btn" onClick={onOpenData} aria-label={t(locale, "data")}>
          <Database size={20} />
        </button>
      </div>
    </header>
  );
}
