import { NextResponse } from "next/server";
import { getLatestReport } from "@/lib/report-store";

/**
 * GET /api/reports/latest – return the most recent daily report.
 */
export async function GET() {
  const report = getLatestReport();
  if (!report) {
    return NextResponse.json(
      { error: "No report yet. Run POST /api/orchestrate first." },
      { status: 404 }
    );
  }
  return NextResponse.json(report);
}
