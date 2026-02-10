# AFH Real Estate Agent Orchestration – Plan & Tasks

## Goal
New Next.js project that **fully executes**:
1. **Monet.Design alignment** – Next.js + TypeScript, production-grade UI (component-ready).
2. **Master + sub-agent orchestration** – One orchestrator controlling multiple Claude-backed sub-agents in parallel.
3. **End-to-end AFH pipeline** – From listing search → WABO/inspection ready → marketing → long-term lease at highest rent.

## Scope (from requirements)
- **Areas:** Puyallup and South Seattle, WA only.
- **Cap:** ≤ $650,000.
- **Criteria:** 3+ bedrooms + den/office/bonus/rec room on ground floor; feasibility to convert to **5+ bedrooms on ground floor** (basement/extra space for caregiver rooms).
- **Output:** Daily report of top properties + approach, marketing, provider finding, lease finalization.

## Architecture (high level)
- **Orchestrator:** Runs on schedule (e.g. 9 AM), breaks work into tasks, delegates to sub-agents, merges results.
- **Sub-agents (each with own context/docs):**
  1. **Listing/Screener** – Filter listings (3+ bed, den/office/bonus/rec, conversion feasibility, Puyallup/South Seattle, ≤$650k).
  2. **Remodel estimator** – Cost/timeline for conversion (ADA, egress, caregiver suite).
  3. **Financial analyst** – NPV/ROI: purchase + reno vs projected AFH rent.
  4. **Inspector coordinator** – (Post-purchase) Book inspector, parse report, WABO/DSHS compliance.
  5. **Marketer** – Listing copy + post to AFH Facebook communities (e.g. Adult Family Home of Washington).
  6. **Negotiator** – Rank providers, draft long-term lease, target highest monthly rent.

- **Stack:** Next.js 14+, TypeScript, serverless-friendly (Vercel). Placeholder/mock for external APIs (Zillow, Facebook, DocuSign) until keys available.
- **Orchestration pattern:** Hierarchical (orchestrator → sub-agents) with optional graph later (e.g. LangGraph).

---

## Checklist

### Phase 1 – Project & orchestration core
- [x] Scaffold Next.js app (TypeScript, Tailwind).
- [x] Define shared types: Listing, Property, Report, SubAgentResult.
- [x] Implement master orchestrator (orchestrator agent) that delegates to sub-agents and merges results.
- [x] Define sub-agent interface (run with context, return structured result).

### Phase 2 – Sub-agents (mock/Claude-ready)
- [x] **Screener** – Input: raw listings (or mock). Output: top N candidates with feasibility notes.
- [x] **Remodel estimator** – Input: property. Output: cost range, timeline, DSHS checklist notes.
- [x] **Financial analyst** – Input: property + remodel. Output: NPV, ROI, projected rent range.
- [x] **Inspector coordinator** – Input: property (post-purchase). Output: checklist, WABO readiness.
- [x] **Marketer** – Input: property + copy. Output: post content + target groups list.
- [x] **Negotiator** – Input: leads + property. Output: ranked providers, suggested lease terms.

### Phase 3 – API & pipeline
- [x] API route: trigger daily pipeline (`POST /api/orchestrate`).
- [x] API route: get latest report (`GET /api/reports/latest`).
- [x] Daily report format: markdown + structured JSON (top 5 properties, approach, marketing, next steps).

### Phase 4 – Dashboard UI
- [x] Dashboard page: pipeline status, last run, top properties summary.
- [x] Report view: full daily report (dark layout).
- [x] Simple run trigger from UI.

### Phase 5 – Docs & review
- [x] README: setup, env vars, how to run orchestrator and sub-agents.
- [x] Add review section below with summary of changes.

---

## Review (implementation complete)
- **Summary of changes:** New Next.js app with master orchestrator and six sub-agents (Screener, Remodel, Financial, Inspector, Marketer, Negotiator). Criteria: Puyallup & South Seattle, ≤$650k, 3+ bed + conversion to 5+ ground-floor. Mock listings and rule-based logic; ready to plug in Claude API and live listing APIs.
- **Files added:** `package.json`, `tsconfig.json`, `next.config.ts`, `tailwind.config.ts`, `postcss.config.mjs`, `src/types/afh.ts`, `src/agents/types.ts`, `src/agents/screener.ts`, `remodel.ts`, `financial.ts`, `inspector.ts`, `marketer.ts`, `negotiator.ts`, `orchestrator.ts`, `data/mock-listings.ts`, `src/lib/report-store.ts`, `src/app/api/orchestrate/route.ts`, `src/app/api/reports/latest/route.ts`, `src/app/globals.css`, `layout.tsx`, `page.tsx`, `README.md`, `.gitignore`.
- **How to run:** `npm install` then `npm run dev`. Open http://localhost:3000 and click "Run pipeline now". Use `POST /api/orchestrate` for cron.
