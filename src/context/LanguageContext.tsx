import { createContext, useContext, useEffect, useMemo, useState } from "react";
import en from "../locales/en-US.json";
import el from "../locales/el-GR.json";
import { getCategoryLabel } from "../utils/categories";

type Language = "en-US" | "el-GR";
type Values = Record<string, string | number>;
type Translate = (key: string, values?: Values) => string;

const translations: Record<Language, Record<string, string>> = { "en-US": en, "el-GR": el };
const storageKey = "distrofinder-language";
const LanguageContext = createContext<{ language: Language; setLanguage: (language: Language) => void; t: Translate; categoryLabel: (category: string) => string } | null>(null);

function initialLanguage(): Language {
  try {
    const saved = localStorage.getItem(storageKey);
    if (saved === "en-US" || saved === "el-GR") return saved;
  } catch (error) {
    console.warn("Unable to read language preference:", error);
  }
  const browserLanguage = navigator.language.toLowerCase();
  return browserLanguage === "el" || browserLanguage.startsWith("el-") ? "el-GR" : "en-US";
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>(initialLanguage);
  const value = useMemo(() => {
    const t: Translate = (key, values) => {
      const catalog = translations[language];
      const text = Object.hasOwn(catalog, key) ? catalog[key]
        : Object.hasOwn(en, key) ? translations["en-US"][key] : key;
      return text.replace(/\{\{(\w+)\}\}/g, (match, name: string) =>
        values?.[name] === undefined ? match : String(values[name]),
      );
    };
    const setLanguage = (next: Language) => {
      setLanguageState(next);
      try {
        localStorage.setItem(storageKey, next);
      } catch (error) {
        console.warn("Unable to save language preference:", error);
      }
    };
    const categoryLabel = (category: string) =>
      language === "el-GR" ? t(getCategoryLabel(category)) : category;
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
