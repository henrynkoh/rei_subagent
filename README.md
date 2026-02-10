# REI Subagent – AFH Pipeline

Next.js project that implements **master orchestrator + sub-agents** for AFH (Adult Family Home) real estate: search properties (Puyallup, South Hill & nearby ~10 mi, ≤$650k, 3+ bed with conversion potential to 5+ ground-floor beds), estimate remodel, financials, WABO/inspection readiness, marketing to AFH Facebook communities, and long-term lease targeting highest rent.

Aligned with [Monet.Design](https://github.com/monet-design/monet-registry) (Next.js + TypeScript, production-grade UI) and built for **Claude sub-agents** and cloud (e.g. Vercel serverless).

## Documentation

| Doc | Description |
|-----|-------------|
| [docs/QUICKSTARTER.md](docs/QUICKSTARTER.md) | Get running in under 5 minutes. |
| [docs/TUTORIAL.md](docs/TUTORIAL.md) | Step-by-step tutorial. |
| [docs/MANUAL.md](docs/MANUAL.md) | Full user manual (API, sub-agents, troubleshooting). |
| [docs/ads/](docs/ads/) | Ad copy for Facebook, Instagram, Threads, Blogger, Naver Blog, Tistory, WordPress, newsletter, email. |

## Quick start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Click **Run pipeline now** to execute the orchestrator and sub-agents; the dashboard shows the latest daily report.

## Architecture

- **Orchestrator** (`src/agents/orchestrator.ts`): Runs at trigger (UI or `POST /api/orchestrate`). Uses mock listings by default; replace with Zillow/Redfin/Realtor API when keys are available.
- **Sub-agents** (each in `src/agents/`):
  1. **Screener** – Filters by area, price, 3+ bed, den/office/bonus/rec/basement; scores conversion feasibility.
  2. **Remodel** – Cost range and timeline for 5+ ground-floor conversion (ADA, egress, DSHS).
  3. **Financial** – NPV/ROI, projected AFH rent range.
  4. **Inspector** – WABO/DSHS checklist and next steps.
  5. **Marketer** – Post copy and target Facebook groups (Adult Family Home of Washington, etc.).
  6. **Negotiator** – Lease terms and target rent range.

Pipeline: Screener → for each top property run Remodel → Financial → (Inspector, Marketer, Negotiator in parallel) → build daily report.

## API

| Method | Path | Description |
|--------|------|-------------|
| POST   | `/api/orchestrate` | Run full pipeline; stores latest report. |
| GET    | `/api/reports/latest` | Return latest daily report (JSON). |

## Env (optional)

- **NEXT_PUBLIC_GITHUB_URL** – Your GitHub repo URL (e.g. `https://github.com/your-username/REI_subagent`). Used for the landing page “GitHub” button and Docs links. See `.env.example`.
- No other required env vars for mock mode. For live listing APIs (Zillow, Redfin, etc.), add keys and wire `OrchestratorContext.rawListings` in the API route or a cron job.

## Cron (e.g. 9 AM daily)

On Vercel, add in `vercel.json` or dashboard:

```json
{
  "crons": [{ "path": "/api/orchestrate", "schedule": "0 9 * * *" }]
}
```

## Criteria (current)

- **Areas:** Puyallup, South Hill, Sumner, Fife, Pacific, Milton, Edgewood, South Seattle (within ~10 mi of Puyallup)
- **Max price:** $650,000
- **Min bedrooms:** 3 (with den/office/bonus/rec or basement conversion potential to 5+ ground-floor)
- **Target:** 5+ usable bedrooms on ground floor for AFH

## Adding Claude to sub-agents

Each sub-agent in `src/agents/*.ts` implements `SubAgent<Input, Output>`. To use Claude:

1. In each agent’s `run()`, call your Claude API (e.g. Anthropic SDK) with the same input/output contract.
2. Pass context (e.g. RAG docs) via `OrchestratorContext.knowledgeBaseId` and load chunks in the agent.
3. Keep the same return type `SubAgentResult<Output>` so the orchestrator does not change.

## License

Private / use as needed.
