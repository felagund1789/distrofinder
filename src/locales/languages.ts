export const availableLanguages: readonly { code: string; name: string; emoji: string }[] = [
  { code: "en-US", name: "English", emoji: "🇺🇸" },
  { code: "el-GR", name: "Ελληνικά", emoji: "🇬🇷" },
  { code: "pt-PT", name: "Português (Portugal)", emoji: "🇵🇹" },
  { code: "fr-FR", name: "Français", emoji: "🇫🇷" },
  { code: "de-DE", name: "Deutsch", emoji: "🇩🇪" },
  { code: "es-ES", name: "Español", emoji: "🇪🇸" },
  { code: "it-IT", name: "Italiano", emoji: "🇮🇹" },
];

export const defaultLanguage = availableLanguages[0].code;

const localeFiles = import.meta.glob<Record<string, string>>("./*.json", {
  eager: true,
  import: "default",
});

export const catalogs: Record<string, Record<string, string>> = Object.fromEntries(
  availableLanguages.map(({ code }) => {
    const catalog = localeFiles[`./${code}.json`];
    if (!catalog) throw new Error(`Missing locale file for ${code}`);
    return [code, catalog];
  }),
);

export function detectLanguage(
  browserLanguage: string,
  languages: readonly { code: string }[] = availableLanguages,
): string {
  const normalized = browserLanguage.toLowerCase();
  const exact = languages.find(({ code }) => code.toLowerCase() === normalized);
  if (exact) return exact.code;
  const primary = normalized.split("-")[0];
  return languages.find(({ code }) => code.toLowerCase().split("-")[0] === primary)?.code
    ?? defaultLanguage;
}
