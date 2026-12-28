import { useCallback, useEffect, useMemo, useState } from "react";
import fallbackJson from "../data/github-fallback.json";
import type { ProjectsResponse } from "../types";

type Status = "loading" | "live" | "fallback";

type GitHubState = {
  data: ProjectsResponse;
  status: Status;
  refreshing: boolean;
  error: string | null;
};

const FALLBACK = fallbackJson as unknown as ProjectsResponse;

/**
 * Loads eligible repositories from the secure Netlify Function (/api/github-projects).
 * The bundled build-time snapshot renders immediately (and is used if the function is
 * unreachable), then live data replaces it. The function is the only place a GitHub token
 * is ever read — nothing secret lives in this bundle.
 */
export function useGitHubProjects() {
  const initial = useMemo<ProjectsResponse>(
    () => ({ ...FALLBACK, source: "fallback" as const, notice: undefined }),
    []
  );
  const [state, setState] = useState<GitHubState>({
    data: initial,
    status: "loading",
    refreshing: false,
    error: null
  });

  const load = useCallback(async (force: boolean) => {
    setState((prev) => ({ ...prev, refreshing: true }));
    let lastError: unknown = null;
    // One quick retry absorbs cold-start / transient blips on the serverless proxy
    // without ever leaving the visitor stuck on the bundled snapshot.
    for (let attempt = 0; attempt < 2; attempt += 1) {
      const controller = new AbortController();
      const timer = window.setTimeout(() => controller.abort(), attempt === 0 ? 8500 : 5500);
      try {
        const url = `/api/github-projects${force ? `?refresh=${Date.now()}` : ""}`;
        const res = await fetch(url, {
          method: "GET",
          headers: { Accept: "application/json" },
          signal: controller.signal,
          cache: "no-store"
        });
        if (!res.ok) throw new Error(`GitHub service responded with ${res.status}`);
        const json = (await res.json()) as ProjectsResponse;
        if (!json || !Array.isArray(json.projects)) throw new Error("Unexpected response from GitHub service");
        setState({
          data: { ...json, source: "live", notice: undefined },
          status: "live",
          refreshing: false,
          error: null
        });
        lastError = null;
        break;
      } catch (error) {
        lastError = error;
      } finally {
        window.clearTimeout(timer);
      }
      if (attempt === 0) await new Promise<void>((resolve) => window.setTimeout(resolve, 250));
    }
    if (lastError) {
      setState((prev) => ({
        ...prev,
        status: "fallback",
        refreshing: false,
        error: lastError instanceof Error ? lastError.message : "Network error"
      }));
    }
  }, []);

  useEffect(() => {
    void load(false);
  }, [load]);

  const refresh = useCallback(() => {
    void load(true);
  }, [load]);

  return { ...state, refresh };
}
