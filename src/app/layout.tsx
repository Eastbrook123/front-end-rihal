import type { Metadata } from "next";
import { headers } from "next/headers";
import { Playfair_Display, Outfit } from "next/font/google";
import "./globals.css";
import { localeConfig } from "@/i18n/config";
import type { Locale } from "@/i18n/config";

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Rihal - Beauty Has An Address",
  description: "Your gateway to authentic Arabian experiences in Oman. Discover mountains, deserts, beaches, and centuries of culture.",
  formatDetection: { telephone: false, date: false, email: false, address: false },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const headersList = await headers();
  const locale = (headersList.get("x-next-intl-locale") || "en") as Locale;
  const { dir } = localeConfig[locale] ?? localeConfig.en;

  return (
    <html lang={locale} dir={dir} className={`${playfair.variable} ${outfit.variable}`} suppressHydrationWarning>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
