/**
 * Main itinerary generation orchestrator.
 * Combines region allocation, intra-region routing, and budget.
 */

import { getDestinations } from "@/lib/destinations";
import { allocateRegions } from "./regionAllocation";
import { planDayInRegion } from "./intraRegionRouting";
import { computeCostBreakdown } from "./budget";
import type { PlannerInputs } from "./types";
import type { GeneratedPlan, CostBreakdown } from "./types";

export async function generateItinerary(
  inputs: PlannerInputs
): Promise<{ plan: GeneratedPlan; cost: CostBreakdown }> {
  const destinations = await getDestinations();
  const maxTicketCost = Math.max(
    ...destinations.map((d) => d.ticket_cost_omr),
    1
  );

  const allocation = allocateRegions(
    inputs.tripDuration,
    destinations,
    inputs.travelMonth
  );

  const dayPlans: GeneratedPlan["dayPlans"] = [];
  let dayIndex = 0;
  let allSelected: import("@/types/destination").Destination[] = [];
  let totalKm = 0;
  const ticketCosts: number[] = [];

  for (const { region, days } of allocation) {
    const regionDests = destinations.filter((d) => d.region.en === region);

    for (let d = 0; d < days; d++) {
      const dayPlan = planDayInRegion(
        regionDests,
        region,
        dayIndex,
        inputs,
        allSelected,
        maxTicketCost
      );

      dayPlans.push(dayPlan);
      totalKm += dayPlan.totalKm;

      dayPlan.stops.forEach((s) => {
        allSelected.push(s.destination);
        ticketCosts.push(s.destination.ticket_cost_omr);
      });

      dayIndex++;
    }
  }

  const cost = computeCostBreakdown(
    totalKm,
    ticketCosts,
    inputs.tripDuration,
    inputs.budgetTier
  );

  return {
    plan: {
      regionAllocation: allocation,
      dayPlans,
      totalKm,
    },
    cost,
  };
}
