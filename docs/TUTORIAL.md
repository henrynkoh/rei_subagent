# REI Subagent – Tutorial

Step-by-step guide: install, first run, read the report, and (optional) schedule daily runs.

---

## Step 1: Install dependencies

Open a terminal in the project folder:

```bash
cd /path/to/REI_subagent
npm install
```

Wait until installation finishes.

---

## Step 2: Start the app

```bash
npm run dev
```

You should see something like:

```
▲ Next.js 14.x.x
- Local: http://localhost:3000
```

Leave this terminal open.

---

## Step 3: Open the dashboard

In your browser, go to **http://localhost:3000**.

You’ll see:

- Title: **REI Subagent – AFH Pipeline**
- Short description of the pipeline (Puyallup & South Seattle, ≤$650k, 3+ bed → 5+ ground-floor)
- Buttons: **Run pipeline now** and **Refresh report**
- Message: *"No report yet. Click Run pipeline now to run the orchestrator and sub-agents."*

---

## Step 4: Run the pipeline

1. Click **Run pipeline now**.
2. The button text changes to **Running…** for a few seconds.
3. When it’s done, the page shows the **latest report**:
   - **Run ID** and **run time**
   - **Status:** completed
   - **Criteria:** areas, max price, min bedrooms
   - **Summary:** markdown table with top properties (address, price, beds, remodel est., projected rent)
   - **Top properties:** each with address, price, beds, conversion feasibility, remodel range, rent range, and (expandable) marketing copy
   - **Next steps:** e.g. submit offers, schedule inspections, post to AFH groups, rank leads

---

## Step 5: Understand the report

- **Summary table:** Quick comparison of the top 5 candidates.
- **Each property card:**  
  - Basic info (address, price, beds, baths, sq ft).  
  - **Conversion feasibility:** e.g. “Feasible: 5 ground-floor potential (convert den/bonus/basement).”  
  - **Remodel:** cost range and timeline.  
  - **Rent:** projected monthly range.  
  - **Marketing copy:** click “Marketing copy” to see the post text and target Facebook groups.

Use this to decide which properties to pursue and what to post in AFH communities.

---

## Step 6: Refresh and run again

- **Refresh report** reloads the latest report from the server (e.g. after running the pipeline from another tab or from an API call).
- Click **Run pipeline now** again to regenerate the report (e.g. after changing mock listings or criteria).

---

## Step 7 (optional): Trigger via API

From another terminal:

**Run the pipeline:**
```bash
curl -X POST http://localhost:3000/api/orchestrate
```

**Get the latest report (JSON):**
```bash
curl http://localhost:3000/api/reports/latest
```

Useful for scripts or cron jobs.

---

## Step 8 (optional): Schedule daily runs

To run the pipeline every day at 9 AM:

1. **Deploy** the app (e.g. to Vercel).
2. **Add a cron job** that sends a POST request to your deployed URL:
   - **Vercel:** In project settings, add a cron with path `/api/orchestrate` and schedule `0 9 * * *` (9 AM UTC; adjust for your timezone if needed).
   - **Other:** Use your host’s cron or a service like cron-job.org to `POST` to `https://your-domain.com/api/orchestrate` at 9 AM.

After that, the “latest report” will update automatically each day (and you can still run it manually anytime).

---

## What’s next?

- **Change criteria or listings:** Edit `src/types/afh.ts` (criteria) and `src/agents/data/mock-listings.ts` (mock data), or wire real listing APIs.
- **Add Claude to agents:** In each sub-agent’s `run()`, call the Claude API and keep the same input/output types.
- **Full reference:** See [MANUAL.md](./MANUAL.md).
