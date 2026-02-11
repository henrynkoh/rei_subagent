/**
 * Shared types for AFH (Adult Family Home) pipeline and sub-agents.
 * Criteria: Puyallup & nearby areas within ~10 mi of Puyallup city hall, ≤$650k, 3+ bed + den/office/bonus/rec, conversion to 5+ ground-floor beds.
 */

/** Areas within ~10 miles of Puyallup city hall, plus South Seattle. */
export const AREAS = [
  "Puyallup",
  "South Hill",
  "Sumner",
  "Fife",
  "Pacific",
  "Milton",
  "Edgewood",
  "South Seattle",
] as const;
export const MAX_PRICE = 650_000;
export const MIN_BEDROOMS = 3;
export const TARGET_GROUND_FLOOR_BEDS = 5;

export interface RawListing {
  id: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  price: number;
  bedrooms: number;
  bathrooms: number;
  sqft?: number;
  description?: string;
  features?: string[]; // e.g. "den", "office", "bonus room", "basement", "rec room"
  link?: string;
  imageUrl?: string;
  /** NWMLS listing number (Northwest MLS). */
  nwmlsNumber?: string;
}

export interface Property extends RawListing {
  area: (typeof AREAS)[number];
  /** Ground-floor bedrooms or convertible (den/office/bonus/rec). */
  groundFloorPotential: number;
  /** Feasibility to reach 5+ ground-floor beds (notes). */
  conversionFeasibility: string;
  /** Screener score 1–10. */
  screenerScore?: number;
}

export interface RemodelEstimate {
  propertyId: string;
  costMin: number;
  costMax: number;
  timelineMonths: number;
  notes: string[];
  dshsChecklistNotes?: string[];
}

export interface FinancialAnalysis {
  propertyId: string;
  purchasePrice: number;
  remodelCost: number;
  totalInvested: number;
  projectedMonthlyRentMin: number;
  projectedMonthlyRentMax: number;
  npv5yr?: number;
  roi?: number;
  summary: string;
}

export interface InspectorResult {
  propertyId: string;
  waboReady: boolean;
  checklist: string[];
  fixesRequired: string[];
  nextSteps: string[];
}

export interface MarketingOutput {
  propertyId: string;
  postCopy: string;
  targetGroups: string[];
  suggestedImages?: string[];
}

export interface NegotiatorOutput {
  propertyId: string;
  rankedProviders: { name: string; score: number; notes: string }[];
  suggestedLeaseTermYears: number;
  targetRentMin: number;
  targetRentMax: number;
  leaseSummary: string;
}

export type SubAgentKind =
  | "screener"
  | "remodel"
  | "financial"
  | "inspector"
  | "marketer"
  | "negotiator";

export interface SubAgentResult<T = unknown> {
  agentId: SubAgentKind;
  success: boolean;
  data?: T;
  error?: string;
  durationMs?: number;
}

export interface PropertyReport {
  property: Property;
  remodel?: RemodelEstimate;
  financial?: FinancialAnalysis;
  inspector?: InspectorResult;
  marketing?: MarketingOutput;
  negotiator?: NegotiatorOutput;
}

export interface DailyReport {
  id: string;
  runAt: string; // ISO
  status: "running" | "completed" | "failed";
  topProperties: PropertyReport[];
  summaryMarkdown: string;
  nextSteps: string[];
  criteria: {
    areas: string[];
    maxPrice: number;
    minBedrooms: number;
    targetGroundFloorBeds: number;
  };
}
