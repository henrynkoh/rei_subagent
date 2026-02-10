# REI Subagent – Quickstarter

Get the AFH pipeline running in under 5 minutes.

## Prerequisites

- **Node.js** 18+ ([nodejs.org](https://nodejs.org))
- **npm** (included with Node)

## 1. Install

```bash
cd REI_subagent
npm install
```

## 2. Run

```bash
npm run dev
```

## 3. Open

Go to **http://localhost:3000** in your browser.

## 4. Run the pipeline

Click **Run pipeline now** on the dashboard. Wait a few seconds. The page will show:

- Last run ID and time
- Summary table of top AFH prospects (Puyallup & South Seattle, ≤$650k)
- Per-property: price, beds, remodel estimate, projected rent
- Marketing copy and next steps

## 5. Optional: run via API

- **Trigger pipeline:** `curl -X POST http://localhost:3000/api/orchestrate`
- **Get latest report:** `curl http://localhost:3000/api/reports/latest`

---

**Next:** See [TUTORIAL.md](./TUTORIAL.md) for a full walkthrough, or [MANUAL.md](./MANUAL.md) for reference.
