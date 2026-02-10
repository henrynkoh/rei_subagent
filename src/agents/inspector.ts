import type { SubAgent } from "./types";
import type { OrchestratorContext } from "./types";
import type { InspectorResult, Property, SubAgentResult } from "@/types/afh";

export const inspectorAgent: SubAgent<Property, InspectorResult> = {
  id: "inspector",
  async run(ctx: OrchestratorContext, property: Property): Promise<SubAgentResult<InspectorResult>> {
    const start = Date.now();
    const checklist = [
      "Bedroom dimensions per DSHS (80–120 sq ft usable).",
      "Egress windows in basement bedrooms.",
      "Fire/smoke/sprinkler as required.",
      "Floor plan submitted for license.",
    ];
    const fixesRequired: string[] = [];
    const waboReady = property.groundFloorPotential >= 5 && (property.features?.includes("mother-in-law suite") ?? false);
    if (!waboReady) fixesRequired.push("Complete conversion to 5+ ground-floor beds and schedule local/WABO inspection.");
    const data: InspectorResult = {
      propertyId: property.id,
      waboReady,
      checklist,
      fixesRequired,
      nextSteps: ["Book local inspector.", "Address fixes from report.", "Resubmit for WABO/DSHS compliance."],
    };
    return {
      agentId: "inspector",
      success: true,
      data,
      durationMs: Date.now() - start,
    };
  },
};
