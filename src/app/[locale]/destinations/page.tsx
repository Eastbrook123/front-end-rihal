import { setRequestLocale } from "next-intl/server";
import { getTranslations } from "next-intl/server";
import { getDestinations } from "@/lib/destinations";
import { Link } from "@/i18n/navigation";
import { LocaleSwitcher } from "@/components/ui/LocaleSwitcher";
import { DestinationFilters } from "@/components/destinations/DestinationFilters";
import { DestinationsList } from "@/components/destinations/DestinationsList";
import type { RegionId, CategoryId } from "@/types/destination";
import type { Locale } from "@/i18n/config";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{
    category?: string;
    region?: string;
    season?: string;
    sort?: string;
    order?: string;
  }>;
};

export default async function DestinationsPage({ params, searchParams }: Props) {
  const { locale } = await params;
  const sp = await searchParams;
  setRequestLocale(locale);

  const t = await getTranslations("Destinations");
  const destinations = await getDestinations();

  const category = sp.category as CategoryId | undefined;
  const region = sp.region as RegionId | undefined;
  const season = sp.season ? parseInt(sp.season, 10) : undefined;
  const sort = sp.sort === "cost" ? "cost" : "popularity";
  const order = sp.order === "desc" ? "desc" : "asc";

  let filtered = [...destinations];

  if (category) {
    filtered = filtered.filter((d) => d.categories.includes(category));
  }
  if (region) {
    filtered = filtered.filter((d) => d.region.en === region);
  }
  if (season !== undefined && !isNaN(season)) {
    filtered = filtered.filter((d) => d.recommended_months.includes(season as 1));
  }

  filtered.sort((a, b) => {
    if (sort === "popularity") {
      const diff = a.crowd_level - b.crowd_level;
      return order === "asc" ? diff : -diff;
    }
    const diff = a.ticket_cost_omr - b.ticket_cost_omr;
    return order === "asc" ? diff : -diff;
  });

  return (
    <div className="min-h-screen bg-[var(--background)]">
      <header className="sticky top-0 z-10 border-b border-[var(--sand)]/50 bg-[var(--background)]/90 backdrop-blur-xl">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6">
          <Link href="/" className="font-playfair text-2xl font-bold text-oman-accent">
            Rihal
          </Link>
          <nav className="flex items-center gap-8">
            <Link
              href="/destinations"
              className="font-semibold text-oman-accent"
            >
              {t("title")}
            </Link>
            <Link
              href="/planner"
              className="rounded-full bg-oman-accent px-6 py-2.5 font-semibold text-white shadow-lg shadow-oman-accent/25 transition hover:bg-oman-accent/90"
            >
              Plan Your Trip
            </Link>
            <LocaleSwitcher />
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-12">
        <DestinationFilters />

        <div className="mt-8">
          {filtered.length === 0 ? (
            <p className="text-center text-gray-500 dark:text-gray-400">
              {t("noResults")}
            </p>
          ) : (
            <DestinationsList
              destinations={filtered}
              locale={locale as Locale}
            />
          )}
        </div>
      </main>
    </div>
  );
}
