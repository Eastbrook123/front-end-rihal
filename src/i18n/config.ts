export const locales = ["en", "ar"] as const;
export type Locale = (typeof locales)[number];

export const localeConfig: Record<
  Locale,
  { dir: "ltr" | "rtl"; label: string }
> = {
  en: { dir: "ltr", label: "English" },
  ar: { dir: "rtl", label: "العربية" },
};
