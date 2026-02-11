"use client";

import { useCallback, useEffect, useState } from "react";
import type { DailyReport } from "@/types/afh";
import { GITHUB_URL } from "@/lib/config";

const SECTIONS = [
  { id: "hero", label: "Home" },
  { id: "overview", label: "Overview" },
  { id: "features", label: "Features" },
  { id: "pipeline", label: "Pipeline" },
  { id: "criteria", label: "Criteria" },
  { id: "try-it", label: "Try it" },
  { id: "api", label: "API" },
  { id: "docs", label: "Docs" },
] as const;

function NavLink({ id, label }: { id: string; label: string }) {
  return (
    <a
      href={`#${id}`}
      className="block rounded-lg px-3 py-2 text-sm text-zinc-400 hover:bg-zinc-800/80 hover:text-zinc-100 transition"
    >
      {label}
    </a>
  );
}

export default function Home() {
  const [report, setReport] = useState<DailyReport | null>(null);
  const [loading, setLoading] = useState(false);
  const [runLoading, setRunLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchReport = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/reports/latest");
      if (res.ok) setReport(await res.json());
      else setReport(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load report");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReport();
  }, [fetchReport]);

  const runPipeline = async () => {
    setRunLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/orchestrate", { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Run failed");
      if (data.report) setReport(data.report);
      else await fetchReport();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Run failed");
    } finally {
      setRunLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex">
      {/* Left sidebar – scrollable nav */}
      <aside
        className="fixed left-0 top-0 z-30 h-screen w-[var(--sidebar-width)] flex-shrink-0 border-r border-zinc-800 bg-zinc-900/95 backdrop-blur flex flex-col"
        aria-label="Page navigation"
      >
        <div className="p-4 border-b border-zinc-800">
          <span className="font-semibold text-zinc-100">REI Subagent</span>
          <p className="text-xs text-zinc-500 mt-0.5">AFH Pipeline</p>
        </div>
        <nav className="flex-1 overflow-y-auto p-3" aria-label="Sections">
          {SECTIONS.map((s) => (
            <NavLink key={s.id} id={s.id} label={s.label} />
          ))}
        </nav>
      </aside>

      {/* Main content */}
      <main className="flex-1 pl-[var(--sidebar-width)] pr-20 pb-24 max-w-4xl mx-auto">
        {/* Hero */}
        <section id="hero" className="py-16 px-6">
          <div className="rounded-2xl bg-gradient-to-br from-emerald-600/20 via-violet-600/10 to-amber-600/10 border border-zinc-700/80 p-8 md:p-10">
            <h1 className="text-3xl md:text-4xl font-bold text-zinc-50 tracking-tight">
              REI Subagent
            </h1>
            <p className="mt-2 text-lg text-zinc-300">
              AFH pipeline: listing → remodel → finance → WABO → market → lease.
            </p>
            <p className="mt-4 text-sm text-zinc-400 max-w-xl">
              Master orchestrator + six sub-agents. Puyallup, South Hill & nearby (~10 mi), ≤$650k, 3+ bed → 5+ ground-floor AFH-ready. One run, one report.
            </p>
          </div>
        </section>

        {/* Overview */}
        <section id="overview" className="py-12 px-6">
          <h2 className="text-2xl font-semibold text-zinc-100 mb-4">Overview</h2>
          <p className="text-zinc-400 leading-relaxed max-w-2xl">
            REI Subagent is a Next.js app that runs a <strong className="text-zinc-300">master orchestrator</strong> and six specialized sub-agents to automate the full Adult Family Home (AFH) workflow: screen listings, estimate remodel cost and timeline, model financials, outline WABO/DSHS inspection steps, generate marketing copy for AFH Facebook groups, and suggest lease targets. Built for Claude sub-agents and serverless (e.g. Vercel).
          </p>
        </section>

        {/* Features */}
        <section id="features" className="py-12 px-6">
          <h2 className="text-2xl font-semibold text-zinc-100 mb-6">Features &amp; functions</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              { name: "Orchestrator", desc: "Runs the pipeline, delegates to sub-agents, merges results.", accent: "hover:border-emerald-500/40" },
              { name: "Screener", desc: "Filters by area, price, 3+ bed, conversion potential; scores feasibility.", accent: "hover:border-violet-500/40" },
              { name: "Remodel", desc: "Cost range & timeline for 5+ ground-floor conversion (ADA, DSHS).", accent: "hover:border-amber-500/40" },
              { name: "Financial", desc: "NPV, ROI, projected AFH rent range.", accent: "hover:border-sky-500/40" },
              { name: "Inspector", desc: "WABO/DSHS checklist and next steps.", accent: "hover:border-rose-500/40" },
              { name: "Marketer", desc: "Post copy and target AFH Facebook groups.", accent: "hover:border-teal-500/40" },
              { name: "Negotiator", desc: "Lease term and target rent for highest monthly rent.", accent: "hover:border-fuchsia-500/40" },
            ].map((f) => (
              <div
                key={f.name}
                className={`rounded-xl border border-zinc-700/80 bg-zinc-900/60 p-4 transition ${f.accent}`}
              >
                <h3 className="font-medium text-zinc-200">{f.name}</h3>
                <p className="mt-1 text-sm text-zinc-500">{f.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Pipeline */}
        <section id="pipeline" className="py-12 px-6">
          <h2 className="text-2xl font-semibold text-zinc-100 mb-4">Pipeline</h2>
          <p className="text-zinc-400 text-sm mb-6 max-w-2xl">
            Screener runs first; then for each top property: Remodel → Financial → Inspector, Marketer, and Negotiator (in parallel). Output is a daily report with top 5 properties and next steps.
          </p>
          <div className="rounded-xl border border-zinc-700 bg-zinc-900/50 p-4 font-mono text-sm text-zinc-400 overflow-x-auto">
            <span className="text-emerald-400">Screener</span>
            <span className="text-zinc-600 mx-2">→</span>
            <span className="text-violet-400">Remodel</span>
            <span className="text-zinc-600 mx-2">→</span>
            <span className="text-amber-400">Financial</span>
            <span className="text-zinc-600 mx-2">→</span>
            <span className="text-sky-400">Inspector</span>
            <span className="text-zinc-600 mx-2">|</span>
            <span className="text-teal-400">Marketer</span>
            <span className="text-zinc-600 mx-2">|</span>
            <span className="text-rose-400">Negotiator</span>
          </div>
        </section>

        {/* Criteria */}
        <section id="criteria" className="py-12 px-6">
          <h2 className="text-2xl font-semibold text-zinc-100 mb-4">Criteria</h2>
          <div className="rounded-xl border border-zinc-700 bg-zinc-900/50 overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-zinc-700 bg-zinc-800/50">
                  <th className="text-left py-3 px-4 text-zinc-300 font-medium">Setting</th>
                  <th className="text-left py-3 px-4 text-zinc-300 font-medium">Value</th>
                </tr>
              </thead>
              <tbody className="text-zinc-400">
                <tr className="border-b border-zinc-800"><td className="py-2 px-4">Areas</td><td className="py-2 px-4">Puyallup, South Hill, Sumner, Fife, Pacific, Milton, Edgewood, South Seattle (WA, within ~10 mi of Puyallup)</td></tr>
                <tr className="border-b border-zinc-800"><td className="py-2 px-4">Max price</td><td className="py-2 px-4">$650,000</td></tr>
                <tr className="border-b border-zinc-800"><td className="py-2 px-4">Min bedrooms</td><td className="py-2 px-4">3 (with den/office/bonus/rec or basement)</td></tr>
                <tr><td className="py-2 px-4">Target</td><td className="py-2 px-4">5+ ground-floor beds for AFH</td></tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* Try it */}
        <section id="try-it" className="py-12 px-6">
          <h2 className="text-2xl font-semibold text-zinc-100 mb-4">Try it</h2>
          <div className="flex flex-wrap gap-3 mb-6">
            <button
              onClick={runPipeline}
              disabled={runLoading}
              className="rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:bg-zinc-700 px-4 py-2 text-sm font-medium transition"
            >
              {runLoading ? "Running…" : "Run pipeline now"}
            </button>
            <button
              onClick={fetchReport}
              disabled={loading}
              className="rounded-lg border border-zinc-600 hover:bg-zinc-800 px-4 py-2 text-sm transition"
            >
              {loading ? "Loading…" : "Refresh report"}
            </button>
          </div>
          {error && (
            <div className="mb-6 rounded-lg bg-red-950/50 border border-red-800 text-red-200 px-4 py-3 text-sm">
              {error}
            </div>
          )}
          {!report && !loading && !error && (
            <div className="rounded-xl border border-zinc-700 bg-zinc-900/50 p-8 text-center text-zinc-400">
              <p className="font-medium text-zinc-300">No report yet.</p>
              <p className="mt-2 text-sm">Click &quot;Run pipeline now&quot; above. The button will show &quot;Running…&quot; for a few seconds, then the report will appear here.</p>
              <p className="mt-3 text-xs text-zinc-500">If you already ran it and still see this, click &quot;Refresh report&quot; or ensure the app is running (e.g. <code className="bg-zinc-800 px-1 rounded">npm run dev:3002</code>).</p>
            </div>
          )}
          {report && (
            <div className="space-y-6">
              <div className="rounded-xl border border-zinc-700 bg-zinc-900/50 p-4">
                <div className="flex flex-wrap gap-4 text-sm">
                  <span>Run: <strong className="text-zinc-200">{report.id}</strong></span>
                  <span>At: {new Date(report.runAt).toLocaleString()}</span>
                  <span>Status: <span className="text-emerald-400">{report.status}</span></span>
                  <span>Criteria: {report.criteria.areas.join(", ")} · ≤${report.criteria.maxPrice.toLocaleString()} · {report.criteria.minBedrooms}+ bed</span>
                </div>
              </div>
              <div>
                <h3 className="text-lg font-medium text-zinc-200 mb-2">Summary</h3>
                <pre className="whitespace-pre-wrap rounded-lg bg-zinc-900 p-4 text-zinc-300 font-sans text-sm overflow-x-auto">
                  {report.summaryMarkdown}
                </pre>
              </div>
              <div>
                <h3 className="text-lg font-medium text-zinc-200 mb-3">Top properties</h3>
                <ul className="space-y-4">
                  {report.topProperties.map((r) => (
                    <li key={r.property.id} className="rounded-xl border border-zinc-700 bg-zinc-900/50 p-5">
                      <div className="font-medium text-zinc-100">
                        {r.property.address}, {r.property.city}, WA {r.property.zip}
                      </div>
                      <div className="mt-2 text-sm text-zinc-400">
                        ${r.property.price.toLocaleString()} · {r.property.bedrooms} bed · {r.property.bathrooms} bath
                        {r.property.sqft && ` · ${r.property.sqft} sq ft`}
                      </div>
                      <div className="mt-2 text-sm text-zinc-500">{r.property.conversionFeasibility}</div>
                      {r.remodel && (
                        <div className="mt-2 text-sm">Remodel: ${r.remodel.costMin.toLocaleString()}–${r.remodel.costMax.toLocaleString()} · {r.remodel.timelineMonths} mo</div>
                      )}
                      {r.financial && (
                        <div className="mt-1 text-sm text-emerald-400">
                          Rent: ${r.financial.projectedMonthlyRentMin.toLocaleString()}–${r.financial.projectedMonthlyRentMax.toLocaleString()}/mo
                        </div>
                      )}
                      {r.marketing && (
                        <details className="mt-3">
                          <summary className="cursor-pointer text-sm text-zinc-400">Marketing copy</summary>
                          <p className="mt-2 text-sm text-zinc-500">{r.marketing.postCopy}</p>
                          <p className="mt-1 text-xs text-zinc-600">Groups: {r.marketing.targetGroups.join(", ")}</p>
                        </details>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-xl border border-zinc-700 bg-zinc-900/50 p-4">
                <h3 className="text-sm font-semibold text-zinc-300 mb-2">Next steps</h3>
                <ul className="list-disc list-inside text-sm text-zinc-400 space-y-1">
                  {report.nextSteps.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </section>

        {/* API */}
        <section id="api" className="py-12 px-6">
          <h2 className="text-2xl font-semibold text-zinc-100 mb-4">API</h2>
          <div className="rounded-xl border border-zinc-700 bg-zinc-900/50 overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-zinc-700 bg-zinc-800/50">
                  <th className="text-left py-3 px-4 text-zinc-300 font-medium">Method</th>
                  <th className="text-left py-3 px-4 text-zinc-300 font-medium">Path</th>
                  <th className="text-left py-3 px-4 text-zinc-300 font-medium">Description</th>
                </tr>
              </thead>
              <tbody className="text-zinc-400">
                <tr className="border-b border-zinc-800">
                  <td className="py-2 px-4 font-mono text-emerald-400">POST</td>
                  <td className="py-2 px-4 font-mono">/api/orchestrate</td>
                  <td className="py-2 px-4">Run full pipeline; stores latest report.</td>
                </tr>
                <tr>
                  <td className="py-2 px-4 font-mono text-sky-400">GET</td>
                  <td className="py-2 px-4 font-mono">/api/reports/latest</td>
                  <td className="py-2 px-4">Return latest daily report (JSON).</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* Docs */}
        <section id="docs" className="py-12 px-6">
          <h2 className="text-2xl font-semibold text-zinc-100 mb-4">Docs</h2>
          <ul className="space-y-2 text-sm">
            <li><a href={`${GITHUB_URL}/blob/main/docs/QUICKSTARTER.md`} target="_blank" rel="noopener noreferrer" className="text-emerald-400 hover:underline">Quickstarter</a> – Get running in under 5 minutes.</li>
            <li><a href={`${GITHUB_URL}/blob/main/docs/TUTORIAL.md`} target="_blank" rel="noopener noreferrer" className="text-emerald-400 hover:underline">Tutorial</a> – Step-by-step walkthrough.</li>
            <li><a href={`${GITHUB_URL}/blob/main/docs/MANUAL.md`} target="_blank" rel="noopener noreferrer" className="text-emerald-400 hover:underline">Manual</a> – Full reference (API, sub-agents, troubleshooting).</li>
            <li><a href={`${GITHUB_URL}/tree/main/docs/ads`} target="_blank" rel="noopener noreferrer" className="text-emerald-400 hover:underline">Ads</a> – Copy for Facebook, Instagram, blogs, newsletter, email.</li>
          </ul>
        </section>
      </main>

      {/* Bottom-right: GitHub link */}
      <a
        href={GITHUB_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-6 right-6 z-40 flex items-center gap-2 rounded-full bg-zinc-800 border border-zinc-600 px-4 py-2.5 text-sm text-zinc-200 hover:bg-zinc-700 hover:border-zinc-500 transition shadow-lg"
        aria-label="Open on GitHub"
      >
        <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden>
          <path fillRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clipRule="evenodd" />
        </svg>
        <span>GitHub</span>
      </a>
    </div>
  );
}
