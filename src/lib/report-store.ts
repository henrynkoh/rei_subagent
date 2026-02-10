import type { DailyReport } from "@/types/afh";

let latestReport: DailyReport | null = null;

export function getLatestReport(): DailyReport | null {
  return latestReport;
}

export function setLatestReport(report: DailyReport): void {
  latestReport = report;
}
