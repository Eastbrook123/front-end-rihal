"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

const TRIP_TYPES = [
  { id: "cultural", href: "/destinations?category=culture" },
  { id: "adventure", href: "/destinations?category=mountain" },
  { id: "family", href: "/destinations?category=beach" },
  { id: "relaxed", href: "/planner" },
] as const;

export function TripTypePills() {
  const t = useTranslations("Landing.tripTypes");

  return (
    <div className="flex flex-wrap gap-4">
      {TRIP_TYPES.map((type) => (
        <Link
          key={type.id}
          href={type.href}
          className="group cartoon-btn rounded-full border-2 border-oman-accent/50 bg-white/90 px-6 py-3 font-bold text-[var(--foreground)] shadow-sm transition-all duration-300 hover:border-oman-accent hover:bg-oman-accent hover:text-white hover:shadow-glow-teal hover:-translate-y-1 hover:scale-105 active:scale-95"
        >
          {t(type.id)}
        </Link>
      ))}
    </div>
  );
}
