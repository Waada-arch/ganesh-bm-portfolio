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
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 9000);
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
    } catch (error) {
      setState((prev) => ({
        ...prev,
        status: "fallback",
        refreshing: false,
        error: error instanceof Error ? error.message : "Network error"
      }));
    } finally {
      window.clearTimeout(timer);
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
