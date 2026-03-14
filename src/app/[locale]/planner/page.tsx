"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { useSavedInterests } from "@/store/useSavedInterests";
import { getDestinations } from "@/lib/destinations";
import { generateItinerary } from "@/planner/generatePlan";
import { setPlannerData, getPlannerData } from "@/lib/db";
import { Link } from "@/i18n/navigation";
import { LocaleSwitcher } from "@/components/ui/LocaleSwitcher";
import dynamic from "next/dynamic";
import type { PlannerInputs } from "@/planner/types";
import type { GeneratedPlan, CostBreakdown } from "@/planner/types";
import type { CategoryId, BudgetTier, TravelIntensity } from "@/types/destination";

const PlannerMap = dynamic(
  () =>
    import("@/components/planner/PlannerMap").then((m) => ({
      default: m.PlannerMap,
    })),
  { ssr: false }
);

export default function PlannerPage() {
  const t = useTranslations("Planner");
  const tCategories = useTranslations("Landing.categories");
  const { ids: savedIds, hydrate, hydrated } = useSavedInterests();

  const [inputs, setInputs] = useState<PlannerInputs>({
    tripDuration: 3,
    budgetTier: "medium",
    travelMonth: 1,
    travelIntensity: "balanced",
    preferredCategories: [],
  });

  const [plan, setPlan] = useState<GeneratedPlan | null>(null);
  const [cost, setCost] = useState<CostBreakdown | null>(null);
  const [loading, setLoading] = useState(false);
  const [activeDay, setActiveDay] = useState(0);
  const [activeStop, setActiveStop] = useState<number | null>(null);

  const [categories, setCategories] = useState<{ id: CategoryId; label: string }[]>([]);

  useEffect(() => {
    if (!hydrated) hydrate();
  }, [hydrated, hydrate]);

  useEffect(() => {
    getDestinations().then((dests) => {
      const cats = new Set<CategoryId>();
      dests.forEach((d) => d.categories.forEach((c) => cats.add(c)));
      setCategories(
        Array.from(cats).map((c) => ({
          id: c,
          label: c === "beach" ? tCategories("beach") : tCategories(c),
        }))
      );
    });
  }, [tCategories]);

  useEffect(() => {
    if (hydrated && savedIds.length > 0 && inputs.preferredCategories.length === 0) {
      getDestinations().then((dests) => {
        const cats = new Set<CategoryId>();
        dests
          .filter((d) => savedIds.includes(d.id))
          .forEach((d) => d.categories.forEach((c) => cats.add(c)));
        setInputs((prev) => ({
          ...prev,
          preferredCategories: Array.from(cats),
        }));
      });
    }
  }, [hydrated, savedIds]);

  useEffect(() => {
    getPlannerData().then((data) => {
      if (data?.userInputs) {
        setInputs(data.userInputs as unknown as PlannerInputs);
      }
      if (data?.generatedPlan) {
        setPlan(data.generatedPlan as unknown as GeneratedPlan);
      }
      if (data?.costBreakdown) {
        setCost(data.costBreakdown as unknown as CostBreakdown);
      }
    });
  }, []);

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const { plan: p, cost: c } = await generateItinerary(inputs);
      setPlan(p);
      setCost(c);
      setActiveDay(0);
      setActiveStop(0);
      await setPlannerData({
        userInputs: inputs,
        generatedPlan: p,
        costBreakdown: c,
      });
    } finally {
      setLoading(false);
    }
  };

  const toggleCategory = (cat: CategoryId) => {
    setInputs((prev) => {
      const next = prev.preferredCategories.includes(cat)
        ? prev.preferredCategories.filter((c) => c !== cat)
        : [...prev.preferredCategories, cat];
      return { ...prev, preferredCategories: next };
    });
  };

  const scoreLabels: Record<string, string> = {
    interest: "Interest match",
    season: "Season fit",
    crowd: "Crowd level",
    cost: "Cost",
    detour: "Route efficiency",
    diversity: "Category diversity",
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
              className="font-semibold text-oman-accent"
            >
              {t("title")}
            </Link>
            <LocaleSwitcher />
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-12">
        <div className="grid gap-10 lg:grid-cols-[360px_1fr]">
          <aside className="rounded-2xl border border-[var(--sand)]/50 bg-white/80 p-8 shadow-lg dark:border-[var(--sand)]/40 dark:bg-[var(--sand)]/20">
            <h2 className="mb-8 font-playfair text-2xl font-bold text-[var(--foreground)]">{t("title")}</h2>

            <div className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-semibold text-[var(--foreground)]">
                  {t("tripDuration")}
                </label>
                <input
                  type="number"
                  min={1}
                  max={7}
                  value={inputs.tripDuration}
                  onChange={(e) =>
                    setInputs((prev) => ({
                      ...prev,
                      tripDuration: parseInt(e.target.value, 10) || 1,
                    }))
                  }
                  className="w-full rounded-xl border border-[var(--sand)] bg-white px-4 py-2.5 font-medium text-[var(--foreground)] transition focus:border-oman-accent focus:ring-2 focus:ring-oman-accent/20 dark:border-[var(--sand)]/50 dark:bg-[var(--sand)]/30"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[var(--foreground)]">
                  {t("budgetTier")}
                </label>
                <select
                  value={inputs.budgetTier}
                  onChange={(e) =>
                    setInputs((prev) => ({
                      ...prev,
                      budgetTier: e.target.value as BudgetTier,
                    }))
                  }
                  className="w-full rounded-xl border border-[var(--sand)] bg-white px-4 py-2.5 font-medium text-[var(--foreground)] transition focus:border-oman-accent focus:ring-2 focus:ring-oman-accent/20 dark:border-[var(--sand)]/50 dark:bg-[var(--sand)]/30"
                >
                  <option value="low">{t("low")}</option>
                  <option value="medium">{t("medium")}</option>
                  <option value="luxury">{t("luxury")}</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[var(--foreground)]">
                  {t("travelMonth")}
                </label>
                <input
                  type="number"
                  min={1}
                  max={12}
                  value={inputs.travelMonth}
                  onChange={(e) =>
                    setInputs((prev) => ({
                      ...prev,
                      travelMonth: parseInt(e.target.value, 10) || 1,
                    }))
                  }
                  className="w-full rounded-xl border border-[var(--sand)] bg-white px-4 py-2.5 font-medium text-[var(--foreground)] transition focus:border-oman-accent focus:ring-2 focus:ring-oman-accent/20 dark:border-[var(--sand)]/50 dark:bg-[var(--sand)]/30"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[var(--foreground)]">
                  {t("travelIntensity")}
                </label>
                <select
                  value={inputs.travelIntensity}
                  onChange={(e) =>
                    setInputs((prev) => ({
                      ...prev,
                      travelIntensity: e.target.value as TravelIntensity,
                    }))
                  }
                  className="w-full rounded-xl border border-[var(--sand)] bg-white px-4 py-2.5 font-medium text-[var(--foreground)] transition focus:border-oman-accent focus:ring-2 focus:ring-oman-accent/20 dark:border-[var(--sand)]/50 dark:bg-[var(--sand)]/30"
                >
                  <option value="relaxed">{t("relaxed")}</option>
                  <option value="balanced">{t("balanced")}</option>
                  <option value="packed">{t("packed")}</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  {t("preferredCategories")}
                </label>
                <div className="flex flex-wrap gap-2">
                  {categories.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => toggleCategory(c.id)}
                      className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                        inputs.preferredCategories.includes(c.id)
                          ? "bg-oman-accent text-white"
                          : "border-2 border-[var(--sand)] text-[var(--foreground)]/80 hover:border-oman-accent dark:border-[var(--sand)]/50"
                      }`}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={handleGenerate}
                disabled={loading}
                className="w-full rounded-full bg-oman-accent py-4 font-semibold text-white shadow-lg shadow-oman-accent/25 transition hover:bg-oman-accent/90 disabled:opacity-50"
              >
                {loading ? "Generating..." : t("generate")}
              </button>
            </div>
          </aside>

          <div className="space-y-6">
            {plan && cost && (
              <>
                <div className="rounded-2xl border border-[var(--sand)]/50 bg-white/80 p-8 shadow-lg dark:border-[var(--sand)]/40 dark:bg-[var(--sand)]/20">
                  <h3 className="mb-6 font-playfair text-xl font-bold text-[var(--foreground)]">{t("regionAllocation")}</h3>
                  <div className="flex flex-wrap gap-3">
                    {plan.regionAllocation.map((a, i) => (
                      <span
                        key={i}
                        className="rounded-full bg-oman-accent/20 px-5 py-2 font-semibold text-oman-accent dark:bg-oman-accent/30"
                      >
                        {a.region}: {a.days} {t("days")}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-[var(--sand)]/50 bg-white/80 p-8 shadow-lg dark:border-[var(--sand)]/40 dark:bg-[var(--sand)]/20">
                  <h3 className="mb-6 font-playfair text-xl font-bold text-[var(--foreground)]">{t("dayByDay")}</h3>
                  <div className="flex gap-3 overflow-x-auto pb-2">
                    {plan.dayPlans.map((dp, i) => (
                      <button
                        key={i}
                        onClick={() => {
                          setActiveDay(i);
                          setActiveStop(0);
                        }}
                        className={`rounded-full px-5 py-2.5 text-sm font-semibold transition ${
                          activeDay === i
                            ? "bg-oman-accent text-white shadow-lg"
                            : "bg-[var(--sand)]/50 text-[var(--foreground)]/80 hover:bg-oman-accent/20 dark:bg-[var(--sand)]/40"
                        }`}
                      >
                        Day {i + 1}
                      </button>
                    ))}
                  </div>

                  {plan.dayPlans[activeDay] && (
                    <div className="mt-4 space-y-3">
                      {plan.dayPlans[activeDay].stops.map((stop, idx) => (
                        <div
                          key={idx}
                          onClick={() => setActiveStop(idx)}
                          className={`cursor-pointer rounded-xl border-2 p-5 transition ${
                            activeStop === idx
                              ? "border-oman-accent bg-oman-accent/10"
                              : "border-[var(--sand)]/50 hover:border-oman-accent/50 dark:border-[var(--sand)]/40"
                          }`}
                        >
                          <div className="flex justify-between">
                            <h4 className="font-medium">
                              {stop.destination.name.en}
                            </h4>
                            <span className="text-sm text-gray-500">
                              {stop.startTime} - {stop.endTime}
                            </span>
                          </div>
                          <p className="mt-1 text-sm text-gray-600">
                            {stop.durationMinutes} min ·{" "}
                            {stop.travelKmToNext.toFixed(0)} km to next
                          </p>
                          <div className="mt-2 text-xs text-amber-700 dark:text-amber-300">
                            {t("whySelected")}:{" "}
                            {stop.scoreBreakdown
                              .map(
                                (b) =>
                                  `${scoreLabels[b.component] ?? b.component} (${b.contribution > 0 ? "+" : ""}${b.contribution.toFixed(2)})`
                              )
                              .join(", ")}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="rounded-2xl border border-[var(--sand)]/50 bg-white/80 p-8 shadow-lg dark:border-[var(--sand)]/40 dark:bg-[var(--sand)]/20">
                  <h3 className="mb-6 font-playfair text-xl font-bold text-[var(--foreground)]">{t("costBreakdown")}</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>{t("fuel")}</span>
                      <span>{cost.fuel.toFixed(2)} OMR</span>
                    </div>
                    <div className="flex justify-between">
                      <span>{t("tickets")}</span>
                      <span>{cost.tickets.toFixed(2)} OMR</span>
                    </div>
                    <div className="flex justify-between">
                      <span>{t("food")}</span>
                      <span>{cost.food.toFixed(2)} OMR</span>
                    </div>
                    <div className="flex justify-between">
                      <span>{t("hotel")}</span>
                      <span>{cost.hotel.toFixed(2)} OMR</span>
                    </div>
                    <div className="mt-2 flex justify-between border-t pt-2 font-semibold">
                      <span>{t("total")}</span>
                      <span>{cost.total.toFixed(2)} OMR</span>
                    </div>
                  </div>
                  <p className="mt-2 text-sm text-gray-500">
                    {t("totalDistance")}: {plan.totalKm.toFixed(0)} km
                  </p>
                </div>

                <div className="rounded-2xl border border-[var(--sand)]/50 bg-white/80 p-8 shadow-lg dark:border-[var(--sand)]/40 dark:bg-[var(--sand)]/20">
                  <h3 className="mb-6 font-playfair text-xl font-bold text-[var(--foreground)]">Map</h3>
                  <PlannerMap
                    dayPlans={plan.dayPlans}
                    activeDayIndex={activeDay}
                    activeStopIndex={activeStop}
                  />
                </div>
              </>
            )}

            {!plan && (
              <div className="rounded-2xl border-2 border-dashed border-[var(--sand)] p-16 text-center dark:border-[var(--sand)]/50">
                <p className="text-[var(--foreground)]/60">
                  Fill in your preferences and click Generate to create your
                  itinerary.
                </p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
