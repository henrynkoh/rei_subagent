import type { SubAgent } from "./types";
import type { OrchestratorContext } from "./types";
import type { MarketingOutput, Property, PropertyReport, SubAgentResult } from "@/types/afh";

const TARGET_GROUPS = [
  "Adult Family Home Group of Washington",
  "AFH Group home providers & Caregivers",
  "Washington State Adult Family Homes",
  "Snohomish/King County AFH providers",
];

export const marketerAgent: SubAgent<PropertyReport, MarketingOutput> = {
  id: "marketer",
  async run(ctx: OrchestratorContext, input: PropertyReport): Promise<SubAgentResult<MarketingOutput>> {
    const start = Date.now();
    const { property, financial } = input;
    const rentRange = financial
      ? `$${financial.projectedMonthlyRentMin.toLocaleString()}–$${financial.projectedMonthlyRentMax.toLocaleString()}/mo potential.`
      : "Strong AFH rent potential.";
    const postCopy = [
      `AFH-ready or high-conversion potential: ${property.address}, ${property.city}, WA ${property.zip}.`,
      `${property.bedrooms} bed, ${property.bathrooms} bath${property.sqft ? `, ${property.sqft} sq ft` : ""}.`,
      property.conversionFeasibility,
      rentRange,
      "5–10 year lease preferred. Serious providers only.",
    ].join(" ");
    const data: MarketingOutput = {
      propertyId: property.id,
      postCopy,
      targetGroups: TARGET_GROUPS,
      suggestedImages: ["Exterior", "Main floor layout", "Basement/suite if applicable"],
    };
    return {
      agentId: "marketer",
      success: true,
      data,
      durationMs: Date.now() - start,
    };
  },
};
