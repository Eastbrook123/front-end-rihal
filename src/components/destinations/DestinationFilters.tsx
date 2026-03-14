"use client";

import { useRouter, usePathname } from "@/i18n/navigation";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import type { RegionId, CategoryId } from "@/types/destination";

const REGIONS: { value: RegionId; labelKey: string }[] = [
  { value: "muscat", labelKey: "Muscat" },
  { value: "dakhiliya", labelKey: "Ad Dakhiliyah" },
  { value: "sharqiya", labelKey: "Ash Sharqiyah" },
  { value: "dhofar", labelKey: "Dhofar" },
  { value: "batinah", labelKey: "Al Batinah" },
  { value: "dhahira", labelKey: "Ad Dhahirah" },
];

const CATEGORIES: CategoryId[] = [
  "mountain",
  "desert",
  "beach",
  "culture",
  "nature",
  "food",
];

const MONTHS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

type SortOption = "popularity" | "cost";
type Order = "asc" | "desc";

export function DestinationFilters() {
  const t = useTranslations("Destinations");
  const tCategories = useTranslations("Landing.categories");
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const category = searchParams.get("category") ?? "";
  const region = searchParams.get("region") ?? "";
  const season = searchParams.get("season") ?? "";
  const sort = (searchParams.get("sort") ?? "popularity") as SortOption;
  const order = (searchParams.get("order") ?? "asc") as Order;

  const updateParams = (updates: Record<string, string>) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([k, v]) => {
      if (v) params.set(k, v);
      else params.delete(k);
    });
    router.replace(`${pathname}?${params.toString()}`);
  };

  return (
    <div className="flex flex-wrap gap-6 rounded-2xl border border-[var(--sand)]/50 bg-white/80 p-6 shadow-sm dark:border-[var(--sand)]/40 dark:bg-[var(--sand)]/25 dark:backdrop-blur-xl">
      <div>
        <label className="mb-2 block text-sm font-semibold text-[var(--foreground)]">
          {t("category")}
        </label>
        <select
          value={category}
          onChange={(e) => updateParams({ category: e.target.value })}
          className="rounded-xl border border-[var(--sand)] bg-white px-4 py-2.5 text-sm font-medium text-[var(--foreground)] transition focus:border-oman-accent focus:ring-2 focus:ring-oman-accent/20 dark:border-[var(--sand)]/50 dark:bg-[var(--sand)]/40 dark:text-[var(--foreground)]"
        >
          <option value="">All</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c === "beach" ? tCategories("beach") : tCategories(c)}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="mb-2 block text-sm font-semibold text-[var(--foreground)]">
          {t("region")}
        </label>
        <select
          value={region}
          onChange={(e) => updateParams({ region: e.target.value })}
          className="rounded-xl border border-[var(--sand)] bg-white px-4 py-2.5 text-sm font-medium text-[var(--foreground)] transition focus:border-oman-accent focus:ring-2 focus:ring-oman-accent/20 dark:border-[var(--sand)]/50 dark:bg-[var(--sand)]/40 dark:text-[var(--foreground)]"
        >
          <option value="">All</option>
          {REGIONS.map((r) => (
            <option key={r.value} value={r.value}>
              {r.labelKey}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="mb-2 block text-sm font-semibold text-[var(--foreground)]">
          {t("season")}
        </label>
        <select
          value={season}
          onChange={(e) => updateParams({ season: e.target.value })}
          className="rounded-xl border border-[var(--sand)] bg-white px-4 py-2.5 text-sm font-medium text-[var(--foreground)] transition focus:border-oman-accent focus:ring-2 focus:ring-oman-accent/20 dark:border-[var(--sand)]/50 dark:bg-[var(--sand)]/40 dark:text-[var(--foreground)]"
        >
          <option value="">Any</option>
          {MONTHS.map((m) => (
            <option key={m} value={String(m)}>
              {m}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="mb-2 block text-sm font-semibold text-[var(--foreground)]">
          {t("sortBy")}
        </label>
        <div className="flex gap-3">
          <select
            value={sort}
            onChange={(e) =>
              updateParams({ sort: e.target.value, order: "asc" })
            }
            className="rounded-xl border border-[var(--sand)] bg-white px-4 py-2.5 text-sm font-medium text-[var(--foreground)] transition focus:border-oman-accent focus:ring-2 focus:ring-oman-accent/20 dark:border-[var(--sand)]/50 dark:bg-[var(--sand)]/40 dark:text-[var(--foreground)]"
          >
            <option value="popularity">{t("popularity")}</option>
            <option value="cost">{t("cost")}</option>
          </select>
          <select
            value={order}
            onChange={(e) => updateParams({ order: e.target.value })}
            className="rounded-xl border border-[var(--sand)] bg-white px-4 py-2.5 text-sm font-medium text-[var(--foreground)] transition focus:border-oman-accent focus:ring-2 focus:ring-oman-accent/20 dark:border-[var(--sand)]/50 dark:bg-[var(--sand)]/40 dark:text-[var(--foreground)]"
          >
            <option value="asc">{t("ascending")}</option>
            <option value="desc">{t("descending")}</option>
          </select>
        </div>
      </div>
    </div>
  );
}
