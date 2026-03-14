/**
 * Multi-objective scoring model for destination selection.
 * All components normalized to [0,1]. Pure functions only.
 *
 * Weights (documented in README):
 * - w_interest: 0.4 (user preference primary)
 * - w_season: 0.25 (season fit critical for Oman)
 * - w_crowd: 0.15 (avoid overcrowding)
 * - w_cost: 0.1 (budget awareness)
 * - w_detour: 0.05 (route efficiency)
 * - w_diversity: 0.05 (category variety)
 */

import type { Destination, CategoryId } from "@/types/destination";
import { detourKm } from "./distance";

export const WEIGHTS = {
  w_interest: 0.4,
  w_season: 0.25,
  w_crowd: 0.15,
  w_cost: 0.1,
  w_detour: 0.05,
  w_diversity: 0.05,
} as const;

/**
 * Jaccard similarity: |intersection| / |union|
 * Returns value in [0, 1].
 */
export function jaccard(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 && b.size === 0) return 1;
  const intersection = [...a].filter((x) => b.has(x)).length;
  const union = new Set([...a, ...b]).size;
  return union === 0 ? 1 : intersection / union;
}

/**
 * Season fit: 1 if month in recommended, else 0.
 * Could be extended to "nearby months" for smoother gradient.
 */
export function seasonFit(
  month: number,
  recommendedMonths: number[]
): number {
  return recommendedMonths.includes(month) ? 1 : 0;
}

/**
 * Normalize crowd_level (1-5) to [0,1] where 1=low crowd (good), 5=high (bad).
 * So we use (5 - x) / 4 so that low crowd = high value.
 * For the score we subtract w_crowd * normalized, so we want normalized to be
 * "crowd badness" = (x-1)/4, so 1->0, 5->1.
 */
export function normalizeCrowd(crowdLevel: number): number {
  return (crowdLevel - 1) / 4;
}

/**
 * Min-max normalize ticket cost across all destinations.
 * Pass maxCost from the dataset for normalization.
 */
export function normalizeCost(ticketCost: number, maxCost: number): number {
  if (maxCost <= 0) return 0;
  return Math.min(1, ticketCost / maxCost);
}

/**
 * Detour penalty normalized. Use a reasonable max detour (e.g. 100km) for scaling.
 */
export function normalizeDetour(detourKm: number, maxDetourKm = 100): number {
  return Math.min(1, detourKm / maxDetourKm);
}

/**
 * Diversity gain: how many new categories does this destination add?
 * Normalized to [0,1]: 1 if adds all missing categories, 0 if adds none.
 */
export function diversityGain(
  destination: Destination,
  selectedCategories: Set<CategoryId>
): number {
  const destCats = new Set(destination.categories);
  const newCats = [...destCats].filter((c) => !selectedCategories.has(c));
  if (selectedCategories.size === 0) return destCats.size > 0 ? 1 : 0;
  return Math.min(1, newCats.length / 6); // 6 total categories
}

export interface ScoreContext {
  userCategories: CategoryId[];
  travelMonth: number;
  currentRoute: Array<{ lat: number; lng: number }>;
  selectedDestinations: Destination[];
  maxTicketCost: number;
}

/**
 * Compute full score for a destination.
 * Returns { score, breakdown } for explanation panel.
 */
export function computeScore(
  destination: Destination,
  ctx: ScoreContext
): { score: number; breakdown: { component: string; contribution: number }[] } {
  const userSet = new Set(ctx.userCategories);
  const destCatSet = new Set(destination.categories);
  const selectedCats = new Set(
    ctx.selectedDestinations.flatMap((d) => d.categories)
  );

  const interestRaw = jaccard(userSet, destCatSet);
  const seasonRaw = seasonFit(ctx.travelMonth, destination.recommended_months);
  const crowdRaw = normalizeCrowd(destination.crowd_level);
  const costRaw = normalizeCost(destination.ticket_cost_omr, ctx.maxTicketCost);
  const detourRaw = normalizeDetour(
    detourKm(
      ctx.currentRoute.map((p) => ({ lat: p.lat, lng: p.lng })),
      { lat: destination.lat, lng: destination.lng }
    )
  );
  const diversityRaw = diversityGain(destination, selectedCats);

  const interest = WEIGHTS.w_interest * interestRaw;
  const season = WEIGHTS.w_season * seasonRaw;
  const crowd = WEIGHTS.w_crowd * crowdRaw;
  const cost = WEIGHTS.w_cost * costRaw;
  const detour = WEIGHTS.w_detour * detourRaw;
  const diversity = WEIGHTS.w_diversity * diversityRaw;

  const score = interest + season - crowd - cost - detour + diversity;

  const breakdown = [
    { component: "interest", contribution: interest },
    { component: "season", contribution: season },
    { component: "crowd", contribution: -crowd },
    { component: "cost", contribution: -cost },
    { component: "detour", contribution: -detour },
    { component: "diversity", contribution: diversity },
  ];

  return {
    score,
    breakdown: breakdown.filter((b) => Math.abs(b.contribution) > 0.001),
  };
}
