/**
 * Shared GitHub eligibility + normalisation logic.
 * Used by:
 *   - netlify/functions/github-projects.mts (runtime, server-side, optional GITHUB_TOKEN)
 *   - scripts/fetch-github.mjs (build-time fallback snapshot)
 *
 * Filtering rules (per project brief):
 *   1. Public, original repositories only (no forks, no archived/disabled repos).
 *   2. Exclude the repository named "v".
 *   3. Exclude the portfolio's own repository.
 *   4. Exclude empty, tiny or code-only repositories without meaningful project information
 *      (requires a meaningful README or description).
 *   5. De-duplicate by repository id and by normalised name.
 */
import { GITHUB_USERNAME, PORTFOLIO_REPO_NAMES, CURATED_PROJECTS } from "./curated-projects.mjs";

export { GITHUB_USERNAME, PORTFOLIO_REPO_NAMES, CURATED_PROJECTS };

export const EXCLUDED_NAMES = new Set(["v", ...PORTFOLIO_REPO_NAMES]);

const MIN_SIZE_KB = 64;
const MIN_README_CHARS = 100;
const MIN_DESCRIPTION_CHARS = 24;

/** Normalise README markdown into comparable prose. */
export function cleanReadme(markdown) {
  if (!markdown) return "";
  return String(markdown)
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/https?:\/\/\S+/g, " ")
    .replace(/[#>*_`~|:-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Cheap metadata-only eligibility check before spending API calls on a README. */
export function quickCheck(repo) {
  if (!repo || typeof repo !== "object") return { ok: false, reason: "invalid" };
  const name = String(repo.name || "").trim();
  const lower = name.toLowerCase();
  if (!name) return { ok: false, reason: "missing-name" };
  if (EXCLUDED_NAMES.has(lower)) return { ok: false, reason: "excluded-name" };
  if (repo.private) return { ok: false, reason: "private" };
  if (repo.fork) return { ok: false, reason: "fork" };
  if (repo.archived) return { ok: false, reason: "archived" };
  if (repo.disabled) return { ok: false, reason: "disabled" };
  if (!repo.default_branch) return { ok: false, reason: "empty" };
  if (typeof repo.size === "number" && repo.size < MIN_SIZE_KB) return { ok: false, reason: "too-small" };
  return { ok: true, reason: null };
}

/** Full eligibility check once the README text is known. */
export function isEligible(repo, readme) {
  const quick = quickCheck(repo);
  if (!quick.ok) return { eligible: false, reason: quick.reason };
  const description = String(repo.description || "").trim();
  const prose = cleanReadme(readme);
  const hasReadme = prose.length >= 40;
  const hasDescription = description.length >= MIN_DESCRIPTION_CHARS;
  if (!hasReadme && !hasDescription) return { eligible: false, reason: "no-project-info" };
  if (prose.length < MIN_README_CHARS && description.length < MIN_README_CHARS) {
    return { eligible: false, reason: "not-enough-project-info" };
  }
  return { eligible: true, reason: null };
}

/** Turn "my-cool_rag-agent" into "My Cool RAG Agent". */
export function prettifyName(name) {
  const acronyms = {
    ai: "AI", ml: "ML", rag: "RAG", llm: "LLM", llms: "LLMs", sql: "SQL", api: "API", cv: "CV",
    nlp: "NLP", ui: "UI", ux: "UX", idp: "IDP", ocr: "OCR", "3d": "3D", "2d": "2D", iot: "IoT",
    django: "Django", flask: "Flask", react: "React", python: "Python", agent: "Agent", agents: "Agents",
    genai: "GenAI", rag: "RAG", mern: "MERN", bi: "BI", cnn: "CNN"
  };
  return String(name || "")
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .split(" ")
    .map((word) => {
      const key = word.toLowerCase();
      if (acronyms[key]) return acronyms[key];
      return key.charAt(0).toUpperCase() + key.slice(1);
    })
    .join(" ");
}

/** First readable paragraph of a README, used as fallback description. */
export function firstParagraph(markdown, maxLength = 220) {
  if (!markdown) return "";
  const blocks = String(markdown)
    .replace(/```[\s\S]*?```/g, "\n\n")
    .split(/\n\s*\n/)
    .map((block) =>
      block
        .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
        .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
        .replace(/<[^>]+>/g, " ")
        .replace(/^[#>\-*\s]+/g, "")
        .replace(/[*_`]/g, "")
        .replace(/\s+/g, " ")
        .trim()
    )
    .filter((block) => block.length >= 40 && !/^(\||-{2,}|!\[)/.test(block) && !/^https?:\/\//.test(block));
  const text = blocks[0] || cleanReadme(markdown);
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength).replace(/\s+\S*$/, "") + "…";
}

/** Merge live repository data with curated details into the portfolio's Project shape. */
export function buildProject(repo, readme, curatedMap = CURATED_PROJECTS) {
  const curated = curatedMap[repo.name] || {};
  const description = curated.description || String(repo.description || "").trim() || firstParagraph(readme);
  const tech = curated.tech && curated.tech.length ? curated.tech : [repo.language, ...(repo.topics || []).map(prettifyName)].filter(Boolean).slice(0, 5);
  const homepage = typeof repo.homepage === "string" && /^https?:\/\//i.test(repo.homepage.trim()) ? repo.homepage.trim() : null;
  const demo = curated.featured !== undefined && curated.demo !== undefined ? curated.demo : homepage;
  const cover = curated.cover || `https://opengraph.githubassets.com/1/${repo.full_name}`;
  return {
    id: repo.id,
    name: repo.name,
    fullName: repo.full_name,
    title: curated.title || prettifyName(repo.name),
    subtitle: curated.subtitle || "",
    category: curated.category || "Open Source",
    year: curated.year || (repo.created_at ? String(new Date(repo.created_at).getFullYear()) : ""),
    description,
    excerpt: curated.subtitle || description,
    highlights: curated.highlights || [],
    tech,
    language: repo.language || null,
    topics: repo.topics || [],
    cover,
    coverPosition: curated.coverPosition || "center center",
    gallery: curated.gallery || [],
    accent: curated.accent || "#ff5a2c",
    repoUrl: repo.html_url,
    demoUrl: demo || null,
    demoLabel: curated.demoLabel || (demo ? "Live demo" : null),
    homepage,
    stars: repo.stargazers_count || 0,
    forks: repo.forks_count || 0,
    pushedAt: repo.pushed_at,
    createdAt: repo.created_at,
    featured: Boolean(curated.featured),
    order: curated.order || 0,
    curated: Boolean(curated.title)
  };
}

async function mapLimit(items, limit, worker) {
  const results = new Array(items.length);
  let next = 0;
  async function run() {
    while (next < items.length) {
      const index = next++;
      results[index] = await worker(items[index], index);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, run));
  return results;
}

function githubHeaders(token) {
  const headers = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "ganesh-bm-portfolio"
  };
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
}

/**
 * Fetch public repositories, apply eligibility rules, merge curated details and return
 * normalised projects. Throws on GitHub/network failure so callers can fall back safely.
 */
export async function fetchEligibleProjects({ username = GITHUB_USERNAME, token = "", fetchImpl = fetch, curatedMap = CURATED_PROJECTS } = {}) {
  const headers = githubHeaders(token);
  const apiBase = "https://api.github.com";
  const listUrl = `${apiBase}/users/${encodeURIComponent(username)}/repos?per_page=100&sort=updated&type=owner`;
  const listRes = await fetchImpl(listUrl, { headers });
  if (!listRes.ok) {
    const error = new Error(`GitHub API responded with ${listRes.status}`);
    error.status = listRes.status;
    throw error;
  }
  const repos = await listRes.json();
  if (!Array.isArray(repos)) throw new Error("Unexpected GitHub API response");

  const seenIds = new Set();
  const seenNames = new Set();
  const candidates = [];
  for (const repo of repos) {
    if (!quickCheck(repo).ok) continue;
    const idKey = repo.id != null ? String(repo.id) : repo.full_name;
    const nameKey = String(repo.name).toLowerCase();
    if (seenIds.has(idKey) || seenNames.has(nameKey)) continue;
    seenIds.add(idKey);
    seenNames.add(nameKey);
    candidates.push(repo);
  }

  const evaluated = await mapLimit(candidates, 4, async (repo) => {
    let readme = "";
    try {
      const readmeRes = await fetchImpl(`${apiBase}/repos/${repo.full_name}/readme`, {
        headers: { ...headers, Accept: "application/vnd.github.raw+json" }
      });
      if (readmeRes.ok) readme = await readmeRes.text();
    } catch {
      readme = "";
    }
    return { repo, readme, check: isEligible(repo, readme) };
  });

  const projects = evaluated
    .filter((entry) => entry.check.eligible)
    .map((entry) => buildProject(entry.repo, entry.readme, curatedMap));

  // Featured projects in curated order first, then most recently pushed.
  projects.sort((a, b) => {
    if (a.featured !== b.featured) return a.featured ? -1 : 1;
    if (a.featured && b.featured) return (a.order || 99) - (b.order || 99);
    return new Date(b.pushedAt || 0).getTime() - new Date(a.pushedAt || 0).getTime();
  });

  return {
    username,
    syncedAt: new Date().toISOString(),
    rateRemaining: listRes.headers?.get?.("x-ratelimit-remaining") ?? null,
    authenticated: Boolean(token),
    count: projects.length,
    featuredCount: projects.filter((p) => p.featured).length,
    libraryCount: projects.filter((p) => !p.featured).length,
    projects
  };
}
