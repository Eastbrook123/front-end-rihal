import Image from "next/image";
import { setRequestLocale } from "next-intl/server";
import { getTranslations } from "next-intl/server";
import { getDestinations, getDestinationById } from "@/lib/destinations";
import { getDestinationImageUrl } from "@/lib/destinationImages";
import { Link } from "@/i18n/navigation";
import { LocaleSwitcher } from "@/components/ui/LocaleSwitcher";
import { notFound } from "next/navigation";
import dynamic from "next/dynamic";
import { SaveInterestButton } from "@/components/destination/SaveInterestButton";
import type { Locale } from "@/i18n/config";

const DestinationMap = dynamic(
  () =>
    import("@/components/destination/DestinationMap").then((m) => ({
      default: m.DestinationMap,
    })),
  { ssr: false }
);

type Props = {
  params: Promise<{ locale: string; id: string }>;
};

export async function generateStaticParams() {
  const destinations = await getDestinations();
  return destinations.flatMap((d) =>
    ["en", "ar"].map((locale) => ({ locale, id: d.id }))
  );
}

export default async function DestinationDetailPage({ params }: Props) {
  const { locale, id } = await params;
  setRequestLocale(locale);

  const destination = await getDestinationById(id);
  if (!destination) notFound();

  const t = await getTranslations("DestinationDetail");
  const tCategories = await getTranslations("Landing.categories");

  const name = destination.name[locale as "en" | "ar"];
  const region = destination.region[locale as "en" | "ar"];
  const company = destination.company[locale as "en" | "ar"];

  const duration =
    destination.avg_visit_duration_minutes >= 60
      ? `${Math.floor(destination.avg_visit_duration_minutes / 60)} ${t("hours")}`
      : `${destination.avg_visit_duration_minutes} ${t("minutes")}`;

  const crowdLabel =
    destination.crowd_level <= 2 ? t("low") : t("high");
  const crowdPercent = ((destination.crowd_level - 1) / 4) * 100;

  const monthNames: Record<number, string> = {
    1: "Jan", 2: "Feb", 3: "Mar", 4: "Apr", 5: "May", 6: "Jun",
    7: "Jul", 8: "Aug", 9: "Sep", 10: "Oct", 11: "Nov", 12: "Dec",
  };

  return (
    <div className="min-h-screen bg-[var(--background)]">
      <header className="sticky top-0 z-10 border-b border-[var(--sand)]/50 bg-[var(--background)]/90 backdrop-blur-xl">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6">
          <Link href="/" className="font-playfair text-2xl font-bold text-oman-accent">
            Rihal
          </Link>
          <nav className="flex items-center gap-8">
            <Link href="/destinations" className="font-medium text-[var(--foreground)]/80 transition hover:text-oman-accent">
              Destinations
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

      <main className="mx-auto max-w-4xl px-6 py-12">
        <Link
          href="/destinations"
          className="mb-8 inline-flex items-center gap-2 font-medium text-oman-accent transition hover:text-oman-accent/80"
        >
          ← Back to Destinations
        </Link>

        <article className="overflow-hidden rounded-2xl border border-[var(--sand)]/50 bg-white shadow-lg dark:border-[var(--sand)]/40 dark:bg-[var(--sand)]/20">
          <div className="flex flex-col gap-6 p-8 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h1 className="font-playfair text-4xl font-bold text-[var(--foreground)]">
                {name}
              </h1>
              <p className="mt-2 font-medium text-oman-teal/80 capitalize dark:text-oman-gold/80">
                {region} · {company}
              </p>
            </div>
            <SaveInterestButton destinationId={destination.id} />
          </div>

          {getDestinationImageUrl(destination.id) ? (
            <div className="relative aspect-[21/9] overflow-hidden">
              <Image
                src={getDestinationImageUrl(destination.id)}
                alt={name}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 672px"
                priority
              />
            </div>
          ) : null}

          <div className="p-8">
          <p className="text-lg leading-relaxed text-[var(--foreground)]/80">
            Explore {name} in {region}. A destination offering{" "}
            {destination.categories
              .map((c) => (c === "beach" ? tCategories("beach") : tCategories(c)))
              .join(", ")}{" "}
            experiences.
          </p>

          <div className="mt-10 grid gap-8 sm:grid-cols-2">
            <div className="rounded-xl border border-[var(--sand)]/50 bg-[var(--sand)]/30 p-6 dark:border-[var(--sand)]/40 dark:bg-[var(--sand)]/25">
              <h3 className="font-playfair text-lg font-bold text-[var(--foreground)]">
                {t("recommendedMonths")}
              </h3>
              <p className="mt-2 text-[var(--foreground)]/80">
                {destination.recommended_months
                  .map((m) => monthNames[m])
                  .join(", ")}
              </p>
            </div>
            <div className="rounded-xl border border-[var(--sand)]/50 bg-[var(--sand)]/30 p-6 dark:border-[var(--sand)]/40 dark:bg-[var(--sand)]/25">
              <h3 className="font-playfair text-lg font-bold text-[var(--foreground)]">
                {t("crowdLevel")}
              </h3>
              <div className="mt-2 h-3 w-full overflow-hidden rounded-full bg-[var(--sand)] dark:bg-[var(--sand)]/60">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-oman-gold to-oman-accent transition-all duration-500"
                  style={{ width: `${crowdPercent}%` }}
                />
              </div>
              <p className="mt-2 font-medium text-[var(--foreground)]/80">{crowdLabel}</p>
            </div>
          </div>

          <div className="mt-8 rounded-xl border border-[var(--sand)]/50 bg-[var(--sand)]/30 p-6 dark:border-white/10 dark:bg-white/5">
            <h3 className="font-playfair text-lg font-bold text-[var(--foreground)]">
              {t("visitDuration")}
            </h3>
            <p className="mt-2 text-[var(--foreground)]/80">{duration}</p>
          </div>

          <div className="mt-8">
            <h3 className="mb-4 font-playfair text-lg font-bold text-[var(--foreground)]">
              {t("mapPreview")}
            </h3>
            <div className="overflow-hidden rounded-xl">
              <DestinationMap destination={destination} />
            </div>
          </div>
          </div>
        </article>
      </main>
    </div>
  );
}
