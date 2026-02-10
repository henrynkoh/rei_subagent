import type {
  DailyReport,
  Property,
  PropertyReport,
  RawListing,
  SubAgentResult,
} from "@/types/afh";

/**
 * Context passed to the orchestrator and sub-agents.
 * Can be extended with RAG/vector docs per sub-agent later.
 */
export interface OrchestratorContext {
  runId: string;
  criteria: {
    areas: string[];
    maxPrice: number;
    minBedrooms: number;
    targetGroundFloorBeds: number;
  };
  rawListings?: RawListing[];
  /** Shared knowledge base reference (e.g. vector store ID). */
  knowledgeBaseId?: string;
}

/**
 * Sub-agent interface: each agent receives context and returns a structured result.
 * Implementations can call Claude API or use rules/mock for now.
 */
export interface SubAgent<Input = unknown, Output = unknown> {
  id: string;
  run(ctx: OrchestratorContext, input: Input): Promise<SubAgentResult<Output>>;
}

/**
 * Result of one orchestration run.
 */
export interface OrchestratorResult {
  report: DailyReport;
  durationMs: number;
  agentResults: Record<string, SubAgentResult>;
}
