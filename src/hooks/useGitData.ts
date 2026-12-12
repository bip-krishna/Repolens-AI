"use client";

import { useState, useEffect } from "react";
import type { GitData } from "@/types";

export function useGitData(owner: string, repo: string, enabled: boolean) {
  const query = new URLSearchParams({ owner, repo }).toString();
  const [revision, setRevision] = useState(0);
  const [result, setResult] = useState<{
    query: string;
    revision: number;
    data: GitData | null;
    error: string | null;
  } | null>(null);

  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    const { signal } = controller;

    async function readHistory() {
      try {
        const response = await fetch(`/api/git?${query}`, { signal });
        const data = await response.json();
        if (!data.success) throw new Error(data.error || "Failed to fetch Git history");
        if (!signal.aborted) setResult({ query, revision, data: data.data, error: null });
      } catch (error) {
        if (!signal.aborted) {
          const message = error instanceof Error ? error.message : "Network error";
          setResult({ query, revision, data: null, error: message });
        }
      }
    }

    void readHistory();
    return () => controller.abort();
  }, [enabled, query, revision]);

  const current = result?.query === query && result.revision === revision ? result : null;
  return {
    gitData: current?.data ?? null,
    loading: enabled && !current,
    error: current?.error ?? null,
    refetch: () => setRevision(value => value + 1),
  };
}
