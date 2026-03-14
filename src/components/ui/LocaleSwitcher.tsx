"use client";

import { usePathname } from "@/i18n/navigation";
import { useRouter } from "@/i18n/navigation";
import { useLocale } from "next-intl";
import { localeConfig } from "@/i18n/config";

export function LocaleSwitcher() {
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const otherLocale = locale === "en" ? "ar" : "en";

  const switchLocale = () => {
    router.replace(pathname, { locale: otherLocale });
  };

  return (
    <button
      onClick={switchLocale}
      className="cartoon-btn rounded-full border-2 border-[var(--sand)] px-4 py-2 text-sm font-bold text-[var(--foreground)]/80 transition-all duration-300 hover:border-oman-accent hover:text-oman-accent hover:scale-105 hover:shadow-glow-teal active:scale-95 dark:border-[var(--sand)]/50 dark:hover:bg-oman-accent/15"
      aria-label={`Switch to ${localeConfig[otherLocale].label}`}
    >
      {localeConfig[otherLocale].label}
    </button>
  );
}
