import type { SubAgent } from "./types";
import type { OrchestratorContext } from "./types";
import type { FinancialAnalysis, Property, PropertyReport, RemodelEstimate, SubAgentResult } from "@/types/afh";

/** WA AFH private room rent range per bed (monthly). */
const RENT_PER_BED_MIN = 4000;
const RENT_PER_BED_MAX = 6000;

export const financialAgent: SubAgent<PropertyReport, FinancialAnalysis> = {
  id: "financial",
  async run(ctx: OrchestratorContext, input: PropertyReport): Promise<SubAgentResult<FinancialAnalysis>> {
    const start = Date.now();
    const { property, remodel } = input;
    const remodelCost = remodel ? (remodel.costMin + remodel.costMax) / 2 : 50_000;
    const totalInvested = property.price + remodelCost;
    const beds = Math.min(property.groundFloorPotential, 6);
    const projectedMonthlyRentMin = beds * RENT_PER_BED_MIN;
    const projectedMonthlyRentMax = beds * RENT_PER_BED_MAX;
    const npv5yr = projectedMonthlyRentMin * 12 * 5 - totalInvested;
    const roi = totalInvested > 0 ? (projectedMonthlyRentMin * 12) / totalInvested : 0;

    const data: FinancialAnalysis = {
      propertyId: property.id,
      purchasePrice: property.price,
      remodelCost,
      totalInvested,
      projectedMonthlyRentMin,
      projectedMonthlyRentMax,
      npv5yr,
      roi,
      summary: `Total ~$${totalInvested.toLocaleString()}; projected rent $${projectedMonthlyRentMin.toLocaleString()}–$${projectedMonthlyRentMax.toLocaleString()}/mo; 5yr NPV ~$${npv5yr.toLocaleString()}.`,
    };
    return {
      agentId: "financial",
      success: true,
      data,
      durationMs: Date.now() - start,
    };
  },
};
