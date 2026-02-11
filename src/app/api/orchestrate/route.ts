import { NextResponse } from "next/server";
import { runOrchestrator } from "@/agents";
import { setLatestReport } from "@/lib/report-store";

/**
 * POST /api/orchestrate – trigger the full pipeline (master + sub-agents).
 * Use from dashboard or Vercel Cron (e.g. 9 AM daily).
 */
export async function POST() {
  try {
    const result = await runOrchestrator();
    setLatestReport(result.report);
    return NextResponse.json({
      ok: true,
      runId: result.report.id,
      status: result.report.status,
      durationMs: result.durationMs,
      topCount: result.report.topProperties.length,
      report: result.report,
    });
  } catch (e) {
    console.error("Orchestrate error:", e);
    return NextResponse.json(
      { ok: false, error: e instanceof Error ? e.message : "Orchestration failed" },
      { status: 500 }
    );
  }
}
