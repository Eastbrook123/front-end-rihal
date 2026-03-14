"use client";

import { DestinationCard } from "@/components/destination/DestinationCard";
import type { Destination } from "@/types/destination";
import type { Locale } from "@/i18n/config";

type Props = {
  destinations: Destination[];
  locale: Locale;
};

export function DestinationsList({ destinations, locale }: Props) {
  return (
    <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
      {destinations.map((d) => (
        <DestinationCard key={d.id} destination={d} locale={locale} />
      ))}
    </div>
  );
}
