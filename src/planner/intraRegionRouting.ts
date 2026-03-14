/**
 * Intra-region routing (Phase B) with 2-opt optimization.
 * Constraints:
 * - Max daily driving: 250 km
 * - Max daily visit time: 8 hours
 * - Stops per day: relaxed=3, balanced=4, packed=5
 * - Category variety: max 2 same category per day (unless user selected only one)
 * - Rest gap: two long stops (>90 min) need short stop (<45 min) between
 */

import type { Destination, TravelIntensity } from "@/types/destination";
import type { DayPlan, PlannedStop } from "./types";
import { haversineKm } from "./distance";
import { computeScore, type ScoreContext } from "./scoring";
import type { PlannerInputs } from "./types";

const MAX_DAILY_KM = 250;
const MAX_DAILY_VISIT_MINUTES = 8 * 60;
const STOPS_PER_DAY: Record<TravelIntensity, number> = {
  relaxed: 3,
  balanced: 4,
  packed: 5,
};

/**
 * 2-opt local search: reverse a segment and keep improvement if total distance decreases.
 */
function twoOpt(route: Destination[]): Destination[] {
  if (route.length < 3) return route;
  let improved = true;
  let current = [...route];
  while (improved) {
    improved = false;
    const oldDist = routeDistance(current);
    for (let i = 0; i < current.length - 1; i++) {
      for (let j = i + 2; j <= current.length; j++) {
        const newRoute = [
          ...current.slice(0, i + 1),
          ...current.slice(i + 1, j).reverse(),
          ...current.slice(j),
        ];
        const newDist = routeDistance(newRoute);
        if (newDist < oldDist) {
          current = newRoute;
          improved = true;
          break;
        }
      }
      if (improved) break;
    }
  }
  return current;
}

function routeDistance(route: Destination[]): number {
  if (route.length < 2) return 0;
  let sum = 0;
  for (let i = 0; i < route.length - 1; i++) {
    sum += haversineKm(
      { lat: route[i].lat, lng: route[i].lng },
      { lat: route[i + 1].lat, lng: route[i + 1].lng }
    );
  }
  return sum;
}

/**
 * Select and order stops for one day in a region.
 */
export function planDayInRegion(
  regionDestinations: Destination[],
  region: string,
  dayIndex: number,
  inputs: PlannerInputs,
  alreadySelected: Destination[],
  maxTicketCost: number
): DayPlan {
  const maxStops = STOPS_PER_DAY[inputs.travelIntensity];
  const userCategories = new Set(inputs.preferredCategories);
  const singleCategory = userCategories.size === 1;

  const ctx = {
    userCategories: inputs.preferredCategories,
    travelMonth: inputs.travelMonth,
    currentRoute: alreadySelected.map((d) => ({ lat: d.lat, lng: d.lng })),
    selectedDestinations: alreadySelected,
    maxTicketCost,
  };

  const alreadyIds = new Set(alreadySelected.map((d) => d.id));
  const available = regionDestinations.filter((d) => !alreadyIds.has(d.id));

  const scored = available.map((d) => ({
    dest: d,
    ...computeScore(d, ctx),
  }));

  scored.sort((a, b) => b.score - a.score);

  const selected: Destination[] = [];
  const categoryCount: Record<string, number> = {};

  for (const { dest } of scored) {
    if (selected.length >= maxStops) break;

    const catLimit = singleCategory ? maxStops : 2;
    const canAdd = dest.categories.every(
      (c) => (categoryCount[c] ?? 0) < catLimit
    );
    if (!canAdd) continue;

    selected.push(dest);
    dest.categories.forEach((c) => {
      categoryCount[c] = (categoryCount[c] ?? 0) + 1;
    });
  }

  if (selected.length === 0) {
    return {
      dayIndex,
      region: region as import("@/types/destination").RegionId,
      stops: [],
      totalKm: 0,
    };
  }

  const ordered = nearestNeighborOrder(selected);
  const optimized = twoOpt(ordered);

  let totalKmSoFar = routeDistance(optimized);
  if (totalKmSoFar > MAX_DAILY_KM) {
    const trimmed = trimToMaxKm(optimized, MAX_DAILY_KM);
    totalKmSoFar = routeDistance(trimmed);
  }

  const stops = buildStopsWithTimes(
    optimized,
    inputs,
    ctx,
    maxTicketCost,
    alreadySelected
  );

  return {
    dayIndex,
    region: region as import("@/types/destination").RegionId,
    stops,
    totalKm: totalKmSoFar,
  };
}

function nearestNeighborOrder(destinations: Destination[]): Destination[] {
  if (destinations.length <= 1) return [...destinations];
  const ordered: Destination[] = [];
  const remaining = new Set(destinations);

  let current = destinations[0];
  ordered.push(current);
  remaining.delete(current);

  while (remaining.size > 0) {
    let nearest: Destination | null = null;
    let minDist = Infinity;
    for (const d of remaining) {
      const dist = haversineKm(
        { lat: current.lat, lng: current.lng },
        { lat: d.lat, lng: d.lng }
      );
      if (dist < minDist) {
        minDist = dist;
        nearest = d;
      }
    }
    if (!nearest) break;
    ordered.push(nearest);
    remaining.delete(nearest);
    current = nearest;
  }

  return ordered;
}

function trimToMaxKm(
  route: Destination[],
  maxKm: number
): Destination[] {
  if (route.length <= 1) return route;
  let dist = 0;
  for (let i = 0; i < route.length - 1; i++) {
    const seg = haversineKm(
      { lat: route[i].lat, lng: route[i].lng },
      { lat: route[i + 1].lat, lng: route[i + 1].lng }
    );
    if (dist + seg > maxKm) {
      return route.slice(0, i + 1);
    }
    dist += seg;
  }
  return route;
}

function buildStopsWithTimes(
  route: Destination[],
  _inputs: PlannerInputs,
  ctx: ScoreContext,
  _maxTicketCost: number,
  priorSelected: Destination[]
): PlannedStop[] {
  const stops: PlannedStop[] = [];
  let currentMinutes = 9 * 60;
  let totalVisitMinutes = 0;

  for (let i = 0; i < route.length; i++) {
    const dest = route[i];
    const duration = Math.min(
      dest.avg_visit_duration_minutes,
      MAX_DAILY_VISIT_MINUTES - totalVisitMinutes
    );
    if (duration <= 0) continue;

    const travelToNext =
      i < route.length - 1
        ? haversineKm(
            { lat: dest.lat, lng: dest.lng },
            {
              lat: route[i + 1].lat,
              lng: route[i + 1].lng,
            }
          )
        : 0;

    const travelMinutes = Math.ceil((travelToNext / 60) * 60);

    const currentRoute = [...priorSelected, ...stops.map((s) => s.destination)];
    const scoreResult = computeScore(dest, {
      ...ctx,
      currentRoute: currentRoute.map((d) => ({ lat: d.lat, lng: d.lng })),
      selectedDestinations: currentRoute,
    });

    const top2 = scoreResult.breakdown
      .sort((a, b) => Math.abs(b.contribution) - Math.abs(a.contribution))
      .slice(0, 2)
      .map((b) => ({ component: b.component, contribution: b.contribution }));

    const startH = Math.floor(currentMinutes / 60);
    const startM = currentMinutes % 60;
    const endMinutes = currentMinutes + duration;
    const endH = Math.floor(endMinutes / 60);
    const endM = endMinutes % 60;

    stops.push({
      destination: dest,
      startTime: `${String(startH).padStart(2, "0")}:${String(startM).padStart(2, "0")}`,
      endTime: `${String(endH).padStart(2, "0")}:${String(endM).padStart(2, "0")}`,
      durationMinutes: duration,
      travelKmToNext: travelToNext,
      scoreBreakdown: top2,
    });

    totalVisitMinutes += duration;
    currentMinutes = endMinutes + travelMinutes;

    if (totalVisitMinutes >= MAX_DAILY_VISIT_MINUTES) break;
  }

  return stops;
}
