/**
 * Budget-aware cost estimation.
 * fuel = total_km / 12 * fuel_price (assuming 12 km/L)
 * tickets = sum(ticket_cost_omr)
 * food = 6 OMR × days
 * hotel = (low: 20 | medium: 45 | luxury: 90) × (days - 1)
 */

import type { BudgetTier } from "@/types/destination";
import type { CostBreakdown } from "./types";
import type { Destination } from "@/types/destination";

const FUEL_PRICE_OMR = 0.25;
const KM_PER_LITER = 12;
const FOOD_PER_DAY_OMR = 6;

const HOTEL_RATES: Record<BudgetTier, number> = {
  low: 20,
  medium: 45,
  luxury: 90,
};

export const BUDGET_THRESHOLDS: Record<BudgetTier, number> = {
  low: 80,
  medium: 150,
  luxury: 300,
};

export function computeCostBreakdown(
  totalKm: number,
  ticketCosts: number[],
  days: number,
  budgetTier: BudgetTier
): CostBreakdown {
  const fuel = (totalKm / KM_PER_LITER) * FUEL_PRICE_OMR;
  const tickets = ticketCosts.reduce((a, b) => a + b, 0);
  const food = FOOD_PER_DAY_OMR * days;
  const hotel = HOTEL_RATES[budgetTier] * Math.max(0, days - 1);

  return {
    fuel,
    tickets,
    food,
    hotel,
    total: fuel + tickets + food + hotel,
  };
}

/**
 * If over budget, suggest swapping high-ticket destinations for lower ones.
 * Returns a list of destination IDs to consider replacing.
 */
export function getBudgetFeasibility(
  totalCost: number,
  budgetTier: BudgetTier
): { feasible: boolean; overBy: number } {
  const threshold = BUDGET_THRESHOLDS[budgetTier];
  return {
    feasible: totalCost <= threshold,
    overBy: Math.max(0, totalCost - threshold),
  };
}
