import type { Language } from "@/types";

const LOCALE: Record<Language, string> = { en: "en-US", bn: "bn-BD" };

export const formatNumber = (n: number, lang: Language) => new Intl.NumberFormat(LOCALE[lang]).format(n);

export const formatCurrency = (n: number, lang: Language) =>
  new Intl.NumberFormat(LOCALE[lang], { style: "currency", currency: "BDT", currencyDisplay: "narrowSymbol", maximumFractionDigits: 0 }).format(n);

export const formatDate = (iso: string, lang: Language) =>
  new Intl.DateTimeFormat(LOCALE[lang], { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(iso));
