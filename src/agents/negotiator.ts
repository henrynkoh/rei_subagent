import type { SubAgent } from "./types";
import type { OrchestratorContext } from "./types";
import type { NegotiatorOutput, PropertyReport, SubAgentResult } from "@/types/afh";

export const negotiatorAgent: SubAgent<PropertyReport, NegotiatorOutput> = {
  id: "negotiator",
  async run(ctx: OrchestratorContext, input: PropertyReport): Promise<SubAgentResult<NegotiatorOutput>> {
    const start = Date.now();
    const { property, financial } = input;
    const targetMin = financial?.projectedMonthlyRentMin ?? 20_000;
    const targetMax = financial?.projectedMonthlyRentMax ?? 35_000;
    const data: NegotiatorOutput = {
      propertyId: property.id,
      rankedProviders: [],
      suggestedLeaseTermYears: 7,
      targetRentMin: targetMin,
      targetRentMax: targetMax,
      leaseSummary: `Target 5–10 year lease; rent goal $${targetMin.toLocaleString()}–$${targetMax.toLocaleString()}/mo. Rank leads by credit, experience, references; draft via DocuSign when ready.`,
    };
    return {
      agentId: "negotiator",
      success: true,
      data,
      durationMs: Date.now() - start,
    };
  },
};
