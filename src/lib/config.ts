/**
 * Public config for links (landing page, docs, GitHub).
 * Set NEXT_PUBLIC_GITHUB_URL in .env.local to override, e.g.:
 * NEXT_PUBLIC_GITHUB_URL=https://github.com/your-username/REI_subagent
 */
export const GITHUB_URL =
  typeof process.env.NEXT_PUBLIC_GITHUB_URL === "string" &&
  process.env.NEXT_PUBLIC_GITHUB_URL.length > 0
    ? process.env.NEXT_PUBLIC_GITHUB_URL
    : "https://github.com/henrynkoh/rei_subagent";
