"use client";

import { Link } from "@/i18n/navigation";
import type { Destination } from "@/types/destination";
import type { Locale } from "@/i18n/config";

const REGION_ORDER = [
  "muscat",
  "dakhiliya",
  "sharqiya",
  "dhofar",
  "batinah",
  "dhahira",
] as const;

const REGION_LABELS: Record<string, string> = {
  muscat: "Muscat",
  dakhiliya: "Ad Dakhiliyah",
  sharqiya: "Ash Sharqiyah",
  dhofar: "Dhofar",
  batinah: "Al Batinah",
  dhahira: "Ad Dhahirah",
};

type Props = {
  destinations: Destination[];
  locale: Locale;
};

export function RegionPills({ destinations, locale }: Props) {
  const regions = REGION_ORDER.filter((r) =>
    destinations.some((d) => d.region.en === r)
  );

  return (
    <div className="flex flex-wrap gap-4">
      {regions.map((region) => (
        <Link
          key={region}
          href={`/destinations?region=${region}`}
          className="group cartoon-card flex items-center gap-3 rounded-2xl border-2 border-oman-light-mint/80 bg-[var(--light-green)]/40 px-6 py-4 shadow-sm transition-all duration-300 hover:border-oman-accent/50 hover:bg-oman-accent/15 hover:shadow-glow-teal hover:-translate-y-1 hover:scale-[1.02] active:scale-95"
        >
          <span className="h-3 w-3 rounded-full bg-oman-teal transition-transform duration-300 group-hover:scale-125" />
          <span className="font-semibold text-[var(--foreground)] group-hover:text-oman-accent">
            {REGION_LABELS[region] ?? region}
          </span>
        </Link>
      ))}
    </div>
  );
}
