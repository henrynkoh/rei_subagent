# REI Subagent – User Manual

Complete reference for the AFH (Adult Family Home) pipeline: master orchestrator, sub-agents, dashboard, and API.

---

## 1. Overview

REI Subagent is a Next.js app that runs a **master orchestrator** and **six sub-agents** to:

1. **Screen** listings (Puyallup, South Hill & nearby ~10 mi, ≤$650k, 3+ bed with conversion potential)
2. **Estimate remodel** cost and timeline for 5+ ground-floor AFH use
3. **Model finances** (NPV, ROI, projected rent)
4. **Check inspection** path (WABO/DSHS)
5. **Generate marketing** copy for AFH Facebook groups
6. **Outline negotiation** (lease term, target rent)

Output: a **daily report** with top properties, summary table, and next steps.

---

## 2. Criteria (built-in)

| Setting | Value |
|--------|--------|
| Areas | Puyallup, South Hill, Sumner, Fife, Pacific, Milton, Edgewood, South Seattle (WA, ~10 mi of Puyallup) |
| Max price | $650,000 |
| Min bedrooms | 3 (with den/office/bonus/rec or basement for conversion) |
| Target | 5+ usable bedrooms on ground floor for AFH |

Criteria are defined in `src/types/afh.ts` and used by the Screener sub-agent.

---

## 3. Dashboard (UI)

- **URL:** `http://localhost:3000` when running `npm run dev`.
- **Run pipeline now** – Runs the full orchestrator and stores the latest report.
- **Refresh report** – Reloads the latest report from the server.
- **Report section** – Run ID, timestamp, status, criteria, summary table, top properties (with remodel, rent, marketing copy), and next steps.

No login; single-user. Latest report is kept in memory (resets on server restart).

---

## 4. API Reference

### POST `/api/orchestrate`

Runs the full pipeline (orchestrator + all sub-agents) and saves the result as the latest report.

**Response (200):**
```json
{
  "ok": true,
  "runId": "run-1234567890",
  "status": "completed",
  "durationMs": 250,
  "topCount": 5
}
```

**Error (500):** `{ "ok": false, "error": "message" }`

---

### GET `/api/reports/latest`

Returns the most recent daily report (JSON).

**Response (200):** Full `DailyReport` object (id, runAt, status, topProperties, summaryMarkdown, nextSteps, criteria).

**Response (404):** `{ "error": "No report yet. Run POST /api/orchestrate first." }`

---

## 5. Sub-agents (reference)

| Agent | Input | Output | Role |
|-------|--------|--------|------|
| Screener | Raw listings (or mock) | Top 5 `Property[]` | Filter by area, price, beds, conversion keywords; score feasibility. |
| Remodel | Property | RemodelEstimate | Cost range, timeline, DSHS notes. |
| Financial | PropertyReport | FinancialAnalysis | Purchase + reno, projected rent, NPV/ROI. |
| Inspector | Property | InspectorResult | WABO/DSHS checklist, fixes, next steps. |
| Marketer | PropertyReport | MarketingOutput | Post copy + target Facebook groups. |
| Negotiator | PropertyReport | NegotiatorOutput | Target rent range, lease summary. |

Agents live in `src/agents/`. Each implements `SubAgent<Input, Output>` and can be swapped for Claude-backed logic.

---

## 6. Data and mock listings

- **Latest report** is stored in memory via `src/lib/report-store.ts` (no database).
- **Mock listings** are in `src/agents/data/mock-listings.ts`. Replace or extend with real listing APIs (Zillow, Redfin, etc.) by passing `rawListings` into `runOrchestrator({ rawListings })` or by loading in the API route.

---

## 7. Scheduling (cron)

To run the pipeline daily (e.g. 9 AM):

- **Vercel:** Add a cron in dashboard or `vercel.json`: path `/api/orchestrate`, schedule `0 9 * * *`.
- **Other hosts:** Use system cron or a scheduler to `POST` to `https://your-domain.com/api/orchestrate`.

---

## 8. Environment variables

- No required env vars for default (mock) mode.
- For live listing APIs or Claude, add your keys (e.g. in `.env.local`) and read them in the relevant agent or API route.

---

## 9. Troubleshooting

| Issue | What to do |
|-------|------------|
| "No report yet" | Run **Run pipeline now** or `POST /api/orchestrate` once. |
| Report empty / no properties | Check mock listings and criteria; ensure at least one listing matches area, price, and bed count. |
| Build fails | Run `npm install` and `npm run build`; ensure Node 18+. |
| Port in use | Start with `npm run dev -- -p 3001` (or another port). |

---

## 10. File map

| Path | Purpose |
|------|---------|
| `README.md` | Project overview, quick start, architecture. |
| `docs/QUICKSTARTER.md` | Minimal steps to run. |
| `docs/TUTORIAL.md` | Step-by-step tutorial. |
| `docs/MANUAL.md` | This manual. |
| `docs/ads/` | Ad copy for Facebook, Instagram, etc. |
| `src/agents/orchestrator.ts` | Master orchestrator. |
| `src/agents/screener.ts` … `negotiator.ts` | Sub-agents. |
| `src/types/afh.ts` | Shared types and criteria. |
