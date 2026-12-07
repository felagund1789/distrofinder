import type { ReactNode } from "react";
import { useLanguage } from "../../context/LanguageContext";
import { availableLanguages } from "../../locales/languages";
import "./../../styles/app-layout.css";

export default function AppLayout({ children }: { children: ReactNode }) {
  const { language, setLanguage, t } = useLanguage();
  return (
    <div className="layout">
      <header className="topnav">
        <span>DistroFinder</span>
        <label className="language-selector">
          <span>{t("Language")}</span>
          <select value={language} onChange={(event) => setLanguage(event.target.value)}>
            {availableLanguages.map(({ code, name, emoji }) => (
              <option key={code} value={code}>{emoji} {name}</option>
            ))}
          </select>
        </label>
      </header>
      <main>{children}</main>
      <footer className="site-footer" role="contentinfo">
        <div className="site-footer__inner">
          <p className="site-footer__copyright">
            {t("© {{year}} DistroFinder. All rights reserved. Made with React.", { year: new Date().getFullYear() })}
          </p>

          <p className="site-footer__disclaimer">
            {t("Data are sourced from DistroWatch. DistroFinder is not affiliated with or endorsed by DistroWatch. For more information, packages, and distribution insights visit")}{" "}
            <a
              href="https://distrowatch.com"
              target="_blank"
              rel="noopener noreferrer"
            >
              https://distrowatch.com
            </a>
            .
          </p>

          <p className="site-footer__repo">
            {t("View the code on")}{" "}
            <a
              href="https://github.com/felagund1789/distrofinder"
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub
            </a>{" "}
            <img
              src="/github-logo.svg"
              alt={t("GitHub logo")}
              className="site-footer__repo-logo"
            />
          </p>
        </div>
      </footer>
    </div>
  );
}
