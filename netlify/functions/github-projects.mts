import type { Config, Context } from "@netlify/functions";
import { fetchEligibleProjects, GITHUB_USERNAME } from "../../shared/github-core.mjs";

/**
 * GET /api/github-projects
 *
 * Server-side proxy for the public GitHub repositories of @Waada-arch.
 * - Applies the portfolio eligibility rules (exclude "v", empty, code-only, forks, duplicates).
 * - Optionally authenticates with a GITHUB_TOKEN environment variable. The token is read
 *   only inside this function on Netlify's servers and is NEVER shipped to the browser.
 * - Responses are cached at Netlify's CDN edge for 5 minutes and served stale for a day
 *   while revalidating, so new eligible repositories appear automatically without a rebuild.
 */
export default async (req: Request, _context: Context) => {
  if (req.method !== "GET" && req.method !== "HEAD") {
    return json({ error: "Method not allowed" }, 405, { Allow: "GET, HEAD" });
  }

  const netlifyEnv = (globalThis as unknown as { Netlify?: { env?: { get(key: string): string | undefined } } }).Netlify?.env;
  const token = (netlifyEnv?.get("GITHUB_TOKEN") || process.env.GITHUB_TOKEN || "").trim();

  try {
    const data = await fetchEligibleProjects({ username: GITHUB_USERNAME, token });
    return json(data, 200, {
      "Cache-Control": "public, max-age=0, s-maxage=300, stale-while-revalidate=86400"
    });
  } catch (error) {
    const status = (error as { status?: number })?.status;
    const message = status === 403 || status === 429
      ? "GitHub API rate limit reached. Showing the bundled project snapshot."
      : "GitHub project data is temporarily unavailable. Showing the bundled project snapshot.";
    return json(
      { error: message, status: status ?? 502, code: status === 403 || status === 429 ? "RATE_LIMITED" : "UPSTREAM_ERROR" },
      status === 403 || status === 429 ? 503 : 502,
      { "Cache-Control": "no-store" }
    );
  }
};

function json(body: unknown, status: number, headers: Record<string, string> = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "X-Content-Type-Options": "nosniff",
      ...headers
    }
  });
}

export const config: Config = {
  path: "/api/github-projects"
};
