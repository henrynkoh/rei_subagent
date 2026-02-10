import type { SubAgent } from "./types";
import type { OrchestratorContext } from "./types";
import type { Property, RemodelEstimate, SubAgentResult } from "@/types/afh";

export const remodelAgent: SubAgent<Property, RemodelEstimate> = {
  id: "remodel",
  async run(ctx: OrchestratorContext, property: Property): Promise<SubAgentResult<RemodelEstimate>> {
    const start = Date.now();
    const needBeds = Math.max(0, 5 - property.groundFloorPotential);
    const baseCost = needBeds * 25_000;
    const costMin = 30_000 + baseCost * 0.8;
    const costMax = 80_000 + baseCost * 1.2;
    const timelineMonths = needBeds <= 1 ? 3 : needBeds <= 2 ? 4 : 6;
    const notes = [
      "ADA ramps/roll-in shower if required.",
      "Egress windows for basement bedrooms.",
      "Fire/sprinkler per DSHS.",
    ];
    if (needBeds > 0) notes.unshift(`Convert ${needBeds} space(s) to bedrooms (walls, egress, plumbing).`);

    const data: RemodelEstimate = {
      propertyId: property.id,
      costMin: Math.round(costMin),
      costMax: Math.round(costMax),
      timelineMonths,
      notes,
      dshsChecklistNotes: ["Bedroom sq ft ≥80–120 per room.", "Usable space, systems per DSHS.", "License floor plan submission."],
    };
    return {
      agentId: "remodel",
      success: true,
      data,
      durationMs: Date.now() - start,
    };
  },
};
