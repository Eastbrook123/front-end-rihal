/**
 * Region identifiers matching the dataset schema.
 */
export type RegionId =
  | "muscat"
  | "dakhiliya"
  | "sharqiya"
  | "dhofar"
  | "batinah"
  | "dhahira";

/**
 * Category identifiers for destinations.
 */
export type CategoryId =
  | "mountain"
  | "beach"
  | "culture"
  | "desert"
  | "nature"
  | "food";

/**
 * Localized string structure for bilingual content.
 */
export interface LocalizedString {
  en: string;
  ar: string;
}

/**
 * Destination schema as provided in the project specification.
 */
export interface Destination {
  id: string;
  name: LocalizedString;
  lat: number;
  lng: number;
  region: {
    en: RegionId;
    ar: string;
  };
  categories: CategoryId[];
  company: LocalizedString;
  avg_visit_duration_minutes: number;
  ticket_cost_omr: number;
  recommended_months: (1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12)[];
  crowd_level: 1 | 2 | 3 | 4 | 5;
}

/**
 * Budget tier for trip planning.
 */
export type BudgetTier = "low" | "medium" | "luxury";

/**
 * Travel intensity for daily stop limits.
 */
export type TravelIntensity = "relaxed" | "balanced" | "packed";
