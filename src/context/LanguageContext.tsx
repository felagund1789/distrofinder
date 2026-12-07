import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { availableLanguages, catalogs, defaultLanguage, detectLanguage } from "../locales/languages";
import { getCategoryLabel } from "../utils/categories";

type Values = Record<string, string | number>;
type Translate = (key: string, values?: Values) => string;

const storageKey = "distrofinder-language";
const LanguageContext = createContext<{ language: string; setLanguage: (language: string) => void; t: Translate; categoryLabel: (category: string) => string } | null>(null);

function initialLanguage(): string {
  try {
    const saved = localStorage.getItem(storageKey);
    if (saved && availableLanguages.some(({ code }) => code === saved)) return saved;
  } catch (error) {
    console.warn("Unable to read language preference:", error);
  }
  return detectLanguage(navigator.language);
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState(initialLanguage);
  const value = useMemo(() => {
    const t: Translate = (key, values) => {
      const catalog = catalogs[language];
      const fallback = catalogs[defaultLanguage];
      const text = Object.hasOwn(catalog, key) ? catalog[key]
        : Object.hasOwn(fallback, key) ? fallback[key] : key;
      return text.replace(/\{\{(\w+)\}\}/g, (match, name: string) =>
        values?.[name] === undefined ? match : String(values[name]),
      );
    };
    const setLanguage = (next: string) => {
      if (!availableLanguages.some(({ code }) => code === next)) {
        throw new Error(`Unsupported language: ${next}`);
      }
      setLanguageState(next);
      try {
        localStorage.setItem(storageKey, next);
      } catch (error) {
        console.warn("Unable to save language preference:", error);
      }
    };
    const categoryLabel = (category: string) =>
      language === defaultLanguage ? category : t(getCategoryLabel(category));
    return { language, setLanguage, t, categoryLabel };
  }, [language]);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error("useLanguage must be used within LanguageProvider");
  return context;
}
