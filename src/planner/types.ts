import type {
  Destination,
  BudgetTier,
  TravelIntensity,
  CategoryId,
  RegionId,
} from "@/types/destination";

export interface PlannerInputs {
  tripDuration: number;
  budgetTier: BudgetTier;
  travelMonth: number;
  travelIntensity: TravelIntensity;
  preferredCategories: CategoryId[];
}

export interface RegionAllocation {
  region: RegionId;
  days: number;
}

export interface PlannedStop {
  destination: Destination;
  startTime: string;
  endTime: string;
  durationMinutes: number;
  travelKmToNext: number;
  scoreBreakdown: { component: string; contribution: number }[];
}

export interface DayPlan {
  dayIndex: number;
  region: RegionId;
  stops: PlannedStop[];
  totalKm: number;
}

export interface GeneratedPlan {
  regionAllocation: RegionAllocation[];
  dayPlans: DayPlan[];
  totalKm: number;
}

export interface CostBreakdown {
  fuel: number;
  tickets: number;
  food: number;
  hotel: number;
  total: number;
}
