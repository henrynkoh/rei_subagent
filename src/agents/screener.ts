import type { SubAgent } from "./types";
import type { OrchestratorContext } from "./types";
import type { Property, RawListing, SubAgentResult } from "@/types/afh";
import { AREAS, MAX_PRICE, MIN_BEDROOMS, TARGET_GROUND_FLOOR_BEDS } from "@/types/afh";
import { MOCK_RAW_LISTINGS } from "./data/mock-listings";

const CONVERSION_KEYWORDS = [
  "den",
  "office",
  "bonus",
  "rec room",
  "recreation",
  "basement",
  "daylight basement",
  "mother-in-law",
  "in-law",
  "main floor bedroom",
  "flex",
  "suite",
];

function hasConversionPotential(features: string[] = [], description = ""): boolean {
  const text = [...features, description].join(" ").toLowerCase();
  return CONVERSION_KEYWORDS.some((k) => text.includes(k));
}

function estimateGroundFloorPotential(listing: RawListing): number {
  const beds = listing.bedrooms;
  const text = [...(listing.features ?? []), listing.description ?? ""].join(" ").toLowerCase();
  let extra = 0;
  if (text.includes("bonus") || text.includes("den") || text.includes("office")) extra += 1;
  if (text.includes("basement") || text.includes("daylight")) extra += 2;
  if (text.includes("mother-in-law") || text.includes("suite")) extra += 2;
  return Math.min(beds + extra, 6);
}

function feasibilityNote(listing: RawListing): string {
  const potential = estimateGroundFloorPotential(listing);
  if (potential >= TARGET_GROUND_FLOOR_BEDS)
    return `Feasible: ${potential} ground-floor potential (convert den/bonus/basement).`;
  return `Moderate: ${potential} potential; reno may add 1–2 beds for caregiver/resident rooms.`;
}

export const screenerAgent: SubAgent<unknown, Property[]> = {
  id: "screener",
  async run(ctx: OrchestratorContext): Promise<SubAgentResult<Property[]>> {
    const start = Date.now();
    const raw = ctx.rawListings ?? MOCK_RAW_LISTINGS;
    const { areas, maxPrice, minBedrooms } = ctx.criteria;

    const filtered: Property[] = raw
      .filter((r) => {
        const inArea = areas.some((a) => r.city.toLowerCase().includes(a.toLowerCase()));
        const priceOk = r.price <= maxPrice;
        const bedsOk = r.bedrooms >= minBedrooms;
        const conversionOk = hasConversionPotential(r.features, r.description);
        return inArea && priceOk && bedsOk && conversionOk;
      })
      .map((r) => {
        const potential = estimateGroundFloorPotential(r);
        const area = AREAS.find((a) => r.city.toLowerCase().includes(a.toLowerCase())) ?? AREAS[0];
        return {
          ...r,
          area,
          groundFloorPotential: potential,
          conversionFeasibility: feasibilityNote(r),
          screenerScore: Math.min(10, 5 + potential + (r.price <= 600_000 ? 2 : 0)),
        };
      })
      .sort((a, b) => (b.screenerScore ?? 0) - (a.screenerScore ?? 0))
      .slice(0, 5);

    return {
      agentId: "screener",
      success: true,
      data: filtered,
      durationMs: Date.now() - start,
    };
  },
};
