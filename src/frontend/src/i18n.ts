import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import en from "./locales/en.json";

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
  },
  lng: "en",
  fallbackLng: "en",
  interpolation: {
    escapeValue: false,
  },
});

export function normalizeLanguage(lang: string): string {
  const trimmed = (lang ?? "").trim();
  if (!trimmed) return "en";

  const lower = trimmed.toLowerCase();
  if (lower === "en" || lower.startsWith("en-")) return "en";
  if (lower === "fr" || lower.startsWith("fr-")) return "fr";
  if (lower === "es" || lower.startsWith("es-")) return "es";
  if (lower === "de" || lower.startsWith("de-")) return "de";
  if (lower === "pt" || lower.startsWith("pt-")) return "pt";
  if (lower === "ja" || lower.startsWith("ja-")) return "ja";

  if (lower === "zh-hans") return "zh-Hans";
  if (lower === "zh" || lower.startsWith("zh-")) return "zh-Hans";

  return "en";
}

export async function loadLanguage(lang: string): Promise<void> {
  const normalized = normalizeLanguage(lang);
  if (normalized === "en") return;
  if (i18n.hasResourceBundle(normalized, "translation")) return;
  try {
    const messages = await import(`./locales/${normalized}.json`);
    i18n.addResourceBundle(normalized, "translation", messages.default);
  } catch {
    return;
  }
}

export default i18n;
