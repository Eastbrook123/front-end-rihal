"use client";

import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { getDestinationImageUrl } from "@/lib/destinationImages";
import type { Destination } from "@/types/destination";
import type { Locale } from "@/i18n/config";

type Props = {
  destination: Destination;
  locale: Locale;
  variant?: "default" | "featured";
};

export function DestinationCard({ destination, locale, variant = "default" }: Props) {
  const name = destination.name[locale as "en" | "ar"];
  const region = destination.region[locale as "en" | "ar"];
  const imageUrl = getDestinationImageUrl(destination.id);

  const isFeatured = variant === "featured";

  return (
    <Link
      href={`/destinations/${destination.id}`}
      className={`group cartoon-card block overflow-hidden rounded-3xl bg-white shadow-lg transition-all duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:-translate-y-3 hover:scale-[1.02] hover:shadow-glow-teal hover:shadow-2xl ${
        isFeatured
          ? "ring-2 ring-oman-teal/50 ring-offset-4 ring-offset-white shadow-glow-teal"
          : "border-2 border-oman-light-mint/60 bg-white"
      }`}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-gradient-to-br from-oman-sand to-oman-desert/30">
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt={name}
            fill
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-110"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          />
        ) : null}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
        <div className="absolute inset-0 border-t-4 border-oman-gold/0 transition-all duration-300 group-hover:border-oman-gold/80 group-hover:shadow-[inset_0_0_30px_rgba(212,168,83,0.2)]" />
        <div className="absolute bottom-0 left-0 right-0 p-5 translate-y-4 opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
          <span className="inline-flex items-center gap-2 text-sm font-semibold text-white drop-shadow-lg">
            Explore Now
            <span className="transition-transform duration-300 group-hover:translate-x-1">→</span>
          </span>
        </div>
      </div>
      <div className="p-5">
        <h3 className="font-playfair text-lg font-bold text-[var(--foreground)] transition group-hover:text-oman-accent">
          {name}
        </h3>
        <p className="mt-1 text-sm font-medium text-oman-teal/80 capitalize dark:text-oman-gold/80">
          {region}
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {destination.categories.slice(0, 3).map((cat) => (
            <span
              key={cat}
              className="rounded-full bg-oman-light-green/80 px-3 py-1 text-xs font-medium text-[var(--foreground)]/90"
            >
              {cat}
            </span>
          ))}
          <span className="text-xs text-[var(--foreground)]/60">
            {destination.avg_visit_duration_minutes} min · {destination.ticket_cost_omr} OMR
          </span>
        </div>
      </div>
    </Link>
  );
}
