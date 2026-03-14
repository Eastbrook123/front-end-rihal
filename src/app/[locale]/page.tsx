import { setRequestLocale } from "next-intl/server";
import { getTranslations } from "next-intl/server";
import { getDestinations } from "@/lib/destinations";
import { Link } from "@/i18n/navigation";
import { LocaleSwitcher } from "@/components/ui/LocaleSwitcher";
import { DestinationCard } from "@/components/destination/DestinationCard";
import { TripTypePills } from "@/components/landing/TripTypePills";
import { RegionPills } from "@/components/landing/RegionPills";
import { HeroParallax } from "@/components/landing/HeroParallax";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import type { CategoryId } from "@/types/destination";
import type { Locale } from "@/i18n/config";

const LANDING_CATEGORIES: CategoryId[] = [
  "mountain",
  "desert",
  "beach",
  "culture",
];

type Props = {
  params: Promise<{ locale: string }>;
};

export default async function LandingPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("Landing");
  const destinations = await getDestinations();

  const byCategory = LANDING_CATEGORIES.reduce(
    (acc, cat) => {
      acc[cat] = destinations.filter((d) => d.categories.includes(cat));
      return acc;
    },
    {} as Record<CategoryId, typeof destinations>
  );

  const featured = destinations
    .sort((a, b) => a.crowd_level - b.crowd_level)
    .slice(0, 6);

  return (
    <div className="min-h-screen bg-[var(--background)]">
      <header className="fixed top-0 left-0 right-0 z-50 border-b border-oman-light-mint/50 bg-white/80 backdrop-blur-2xl">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6">
          <Link
            href="/"
            className="font-playfair text-2xl font-bold tracking-tight text-oman-accent transition-colors duration-300 hover:text-oman-teal"
          >
            Rihal
          </Link>
          <nav className="flex items-center gap-8">
            <Link
              href="/destinations"
              className="text-sm font-medium text-[var(--foreground)]/80 transition-all duration-300 hover:text-oman-accent hover:tracking-wide"
            >
              {t("exploreDestinations")}
            </Link>
            <Link
              href="/planner"
              className="cartoon-btn rounded-full bg-oman-accent px-6 py-2.5 font-bold text-white shadow-glow-teal transition-all duration-300 hover:bg-oman-accent/90 hover:shadow-glow-teal hover:scale-105 active:scale-95"
            >
              {t("planYourTrip")}
            </Link>
            <LocaleSwitcher />
          </nav>
        </div>
      </header>

      <main>
        <HeroParallax
          tagline={t("tagline")}
          heroTitle={t("heroTitle")}
          heroSubtitle={t("heroSubtitle")}
          planCta={t("planYourTrip")}
          exploreCta={t("exploreDestinations")}
        />

        <section className="section-arch relative border-b border-oman-light-mint/60 bg-[var(--light-yellow)]/50 pt-20 pb-16 dark:border-oman-light-mint/30 dark:bg-[var(--light-yellow)]/30">
          <div className="mx-auto max-w-7xl px-6">
            <h2 className="section-heading mb-8 font-playfair text-2xl font-bold text-[var(--foreground)] md:text-3xl">
              {t("thingsToDo")}
            </h2>
            <TripTypePills />
          </div>
        </section>

        <section className="bg-[var(--light-blue)]/40 py-16">
          <div className="mx-auto max-w-7xl px-6">
            <h2 className="section-heading mb-8 font-playfair text-2xl font-bold text-[var(--foreground)] md:text-3xl">
              {t("regions")}
            </h2>
            <RegionPills destinations={destinations} locale={locale as Locale} />
          </div>
        </section>

        {LANDING_CATEGORIES.map((category, idx) => {
          const items = byCategory[category];
          if (!items.length) return null;

          const categoryLabel =
            category === "beach"
              ? t("categories.beach")
              : t(`categories.${category}`);

          return (
            <section
              key={category}
              className={`py-20 ${idx % 2 === 1 ? "bg-[var(--light-green)]/40" : "bg-white"}`}
            >
              <div className="mx-auto max-w-7xl px-6">
                <h2 className="section-heading mb-10 font-playfair text-2xl font-bold text-[var(--foreground)] md:text-3xl">
                  {categoryLabel}
                </h2>
                <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                  {items.slice(0, 6).map((d, i) => (
                    <ScrollReveal key={d.id} delay={i * 80} direction="up">
                      <DestinationCard
                        destination={d}
                        locale={locale as Locale}
                      />
                    </ScrollReveal>
                  ))}
                </div>
                {items.length > 6 && (
                  <div className="mt-10 text-center">
                    <Link
                      href={`/destinations?category=${category}`}
                      className="inline-flex items-center gap-2 font-semibold text-oman-accent transition-all duration-300 hover:text-oman-teal hover:gap-3"
                    >
                      {t("viewAll")}
                      <span>→</span>
                    </Link>
                  </div>
                )}
              </div>
            </section>
          );
        })}

        <section className="border-t border-oman-light-mint/60 bg-gradient-to-b from-[var(--light-mint)]/60 to-[var(--background)] py-24">
          <div className="mx-auto max-w-7xl px-6">
            <h2 className="section-heading mb-4 font-playfair text-2xl font-bold text-[var(--foreground)] md:text-4xl">
              {t("featuredDestinations")}
            </h2>
            <p className="mb-12 text-[var(--foreground)]/70">
              {t("featuredSubtitle")}
            </p>
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {featured.map((d, i) => (
                <ScrollReveal key={d.id} delay={i * 100} direction="up">
                  <DestinationCard
                    destination={d}
                    locale={locale as Locale}
                    variant="featured"
                  />
                </ScrollReveal>
              ))}
            </div>
            <div className="mt-14 text-center">
              <Link
                href="/destinations"
                className="cartoon-btn inline-flex items-center gap-2 rounded-full border-2 border-oman-accent px-8 py-3 font-bold text-oman-accent transition-all duration-300 hover:bg-oman-accent hover:text-white hover:scale-105 hover:shadow-glow-teal active:scale-95"
              >
                {t("viewAll")}
                <span>→</span>
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="relative border-t border-oman-light-mint/60 bg-[var(--light-blue)]/30 py-14 pattern-geometric">
        <div className="mx-auto max-w-7xl px-6">
          <div className="flex flex-col items-center justify-between gap-6 md:flex-row">
            <p className="font-playfair text-2xl font-bold text-gradient-oman">
              Rihal
            </p>
            <p className="text-center text-sm text-[var(--foreground)]/60">
              Beauty Has An Address · Oman Tourism Planning Platform
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
