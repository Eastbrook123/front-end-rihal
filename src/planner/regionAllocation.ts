/**
 * Region-level planning (Phase A).
 * Allocate trip days across regions with constraints:
 * - Trip >= 3 days: must visit >= 2 regions
 * - No region > ceil(days/2) days
 * - Use season fit + diversity for allocation
 */

import type { Destination, RegionId } from "@/types/destination";
import type { RegionAllocation } from "./types";
import { seasonFit } from "./scoring";

const REGIONS: RegionId[] = [
  "muscat",
  "dakhiliya",
  "sharqiya",
  "dhofar",
  "batinah",
  "dhahira",
];

function getRegionScore(
  region: RegionId,
  destinations: Destination[],
  travelMonth: number
): number {
  const inRegion = destinations.filter((d) => d.region.en === region);
  if (inRegion.length === 0) return 0;
  const avgSeasonFit =
    inRegion.reduce(
      (sum, d) => sum + seasonFit(travelMonth, d.recommended_months),
      0
    ) / inRegion.length;
  const avgCrowdInverse =
    1 -
    inRegion.reduce((sum, d) => sum + (d.crowd_level - 1) / 4, 0) /
      inRegion.length;
  return avgSeasonFit * 0.7 + avgCrowdInverse * 0.3;
}

/**
 * Allocate days across regions. Returns ordered list of { region, days }.
 */
export function allocateRegions(
  tripDays: number,
  destinations: Destination[],
  travelMonth: number
): RegionAllocation[] {
  const maxDaysPerRegion = Math.ceil(tripDays / 2);
  const minRegions = tripDays >= 3 ? 2 : 1;

  const scores = REGIONS.map((r) => ({
    region: r,
    score: getRegionScore(r, destinations, travelMonth),
    count: destinations.filter((d) => d.region.en === r).length,
  }));

  const viable = scores.filter((s) => s.count > 0);
  if (viable.length === 0) {
    return [{ region: "muscat", days: tripDays }];
  }

  viable.sort((a, b) => b.score - a.score);

  const allocation: RegionAllocation[] = [];
  let remaining = tripDays;

  for (let i = 0; i < viable.length && remaining > 0; i++) {
    const { region } = viable[i];
    const regionsLeft = viable.length - i;
    const needAtLeast = regionsLeft <= minRegions - allocation.length ? 1 : 0;
    const fairShare = Math.ceil(remaining / regionsLeft);
    const days = Math.max(
      needAtLeast,
      Math.min(maxDaysPerRegion, fairShare, remaining)
    );
    const actual = Math.min(days, remaining);
    if (actual > 0) {
      allocation.push({ region, days: actual });
      remaining -= actual;
    }
  }

  if (remaining > 0 && allocation.length > 0) {
    allocation[0].days += remaining;
  }

  return allocation.filter((a) => a.days > 0);
}
