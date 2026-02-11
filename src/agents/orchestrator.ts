import type { DailyReport, Property, PropertyReport, SubAgentResult } from "@/types/afh";
import type { OrchestratorContext, OrchestratorResult } from "./types";
import { screenerAgent } from "./screener";
import { remodelAgent } from "./remodel";
import { financialAgent } from "./financial";
import { inspectorAgent } from "./inspector";
import { marketerAgent } from "./marketer";
import { negotiatorAgent } from "./negotiator";
import { MOCK_RAW_LISTINGS } from "./data/mock-listings";
import { AREAS, MAX_PRICE, MIN_BEDROOMS, TARGET_GROUND_FLOOR_BEDS } from "@/types/afh";

const DEFAULT_CRITERIA = {
  areas: [...AREAS],
  maxPrice: MAX_PRICE,
  minBedrooms: MIN_BEDROOMS,
  targetGroundFloorBeds: TARGET_GROUND_FLOOR_BEDS,
};

/**
 * Master orchestrator: runs screener, then for each top property runs
 * remodel → financial → inspector, marketer, negotiator (parallel per property).
 */
export async function runOrchestrator(options?: {
  runId?: string;
  rawListings?: typeof MOCK_RAW_LISTINGS;
  criteria?: Partial<OrchestratorContext["criteria"]>;
}): Promise<OrchestratorResult> {
  const start = Date.now();
  const runId = options?.runId ?? `run-${Date.now()}`;
  const criteria = { ...DEFAULT_CRITERIA, ...options?.criteria };
  const ctx: OrchestratorContext = {
    runId,
    criteria,
    rawListings: options?.rawListings ?? MOCK_RAW_LISTINGS,
  };

  const agentResults: Record<string, SubAgentResult> = {};

  // Step 1: Screener
  const screenerResult = await screenerAgent.run(ctx, undefined);
  agentResults.screener = screenerResult;
  if (!screenerResult.success || !screenerResult.data?.length) {
    const report: DailyReport = {
      id: runId,
      runAt: new Date().toISOString(),
      status: "completed",
      topProperties: [],
      summaryMarkdown: "No properties met criteria.",
      nextSteps: ["Adjust criteria or add listing sources.", "Re-run tomorrow."],
      criteria: { areas: criteria.areas, maxPrice: criteria.maxPrice, minBedrooms: criteria.minBedrooms, targetGroundFloorBeds: criteria.targetGroundFloorBeds },
    };
    return { report, durationMs: Date.now() - start, agentResults };
  }

  const topProperties: Property[] = screenerResult.data;

  // Step 2–6: For each property, run remodel → financial, then inspector, marketer, negotiator
  const reports: PropertyReport[] = [];
  for (const property of topProperties) {
    const propReport: PropertyReport = { property };

    const remodelRes = await remodelAgent.run(ctx, property);
    agentResults[`remodel-${property.id}`] = remodelRes;
    if (remodelRes.success && remodelRes.data) propReport.remodel = remodelRes.data;

    propReport.financial = undefined;
    const finRes = await financialAgent.run(ctx, propReport);
    agentResults[`financial-${property.id}`] = finRes;
    if (finRes.success && finRes.data) propReport.financial = finRes.data;

    const [inspRes, markRes, negRes] = await Promise.all([
      inspectorAgent.run(ctx, property),
      marketerAgent.run(ctx, propReport),
      negotiatorAgent.run(ctx, propReport),
    ]);
    agentResults[`inspector-${property.id}`] = inspRes;
    agentResults[`marketer-${property.id}`] = markRes;
    agentResults[`negotiator-${property.id}`] = negRes;
    if (inspRes.success && inspRes.data) propReport.inspector = inspRes.data;
    if (markRes.success && markRes.data) propReport.marketing = markRes.data;
    if (negRes.success && negRes.data) propReport.negotiator = negRes.data;

    reports.push(propReport);
  }

  const summaryMarkdown = buildSummaryMarkdown(reports);
  const nextSteps = [
    "Submit offers on top-ranked properties.",
    "Schedule inspections for under-contract properties.",
    "Post to AFH Facebook groups (use Marketer output).",
    "Rank leads and draft long-term lease (Negotiator).",
  ];

  const report: DailyReport = {
    id: runId,
    runAt: new Date().toISOString(),
    status: "completed",
    topProperties: reports,
    summaryMarkdown,
    nextSteps,
    criteria: { areas: criteria.areas, maxPrice: criteria.maxPrice, minBedrooms: criteria.minBedrooms, targetGroundFloorBeds: criteria.targetGroundFloorBeds },
  };

  return {
    report,
    durationMs: Date.now() - start,
    agentResults,
  };
}

/** Build a search URL for this property so the link shows results for this address (not NWMLS default search). */
function propertySearchUrl(property: { address: string; city: string; state: string }): string {
  const q = encodeURIComponent(`${property.address}, ${property.city}, ${property.state} real estate`);
  return `https://www.google.com/search?q=${q}`;
}

function buildSummaryMarkdown(reports: PropertyReport[]): string {
  const lines = [
    `# Top AFH Prospects – ${new Date().toLocaleDateString("en-US", { dateStyle: "long" })}`,
    "",
    `**Criteria:** Puyallup, South Hill & nearby (~10 mi), ≤$650k, 3+ bed + conversion potential to 5+ ground-floor beds.`,
    "",
    "| # | Address | Price | Beds | Remodel est. | Projected rent/mo | NWMLS # | Link |",
    "|---|---------|-------|------|--------------|-------------------|---------|------|",
  ];
  reports.forEach((r, i) => {
    const price = r.property.price.toLocaleString();
    const remodel = r.remodel ? `$${r.remodel.costMin.toLocaleString()}–$${r.remodel.costMax.toLocaleString()}` : "—";
    const rent = r.financial ? `$${r.financial.projectedMonthlyRentMin.toLocaleString()}–$${r.financial.projectedMonthlyRentMax.toLocaleString()}` : "—";
    const nwmls = r.property.nwmlsNumber ?? "—";
    const searchUrl = propertySearchUrl(r.property);
    const url = `[Search](${searchUrl})`;
    lines.push(`| ${i + 1} | ${r.property.address}, ${r.property.city} | $${price} | ${r.property.bedrooms} | ${remodel} | ${rent} | ${nwmls} | ${url} |`);
  });
  lines.push("", "**Link:** Opens a search for that property’s address (use when real NWMLS listing URLs are not yet connected).");
  lines.push("", "**Next:** Approach, inspect, market to AFH groups, negotiate long-term lease for highest rent.");
  return lines.join("\n");
}
