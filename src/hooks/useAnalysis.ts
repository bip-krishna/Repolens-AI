"use client";

import { useState, useEffect } from "react";
import type { AISummary, RepoAnalysis } from "@/types";

interface ReportResult {
  query: string;
  revision: number;
  analysis: RepoAnalysis | null;
  error: string | null;
  summaryLoading: boolean;
}

export function useAnalysis(owner: string, repo: string) {
  const query = new URLSearchParams({ owner, repo }).toString();
  const [revision, setRevision] = useState(0);
  const [result, setResult] = useState<ReportResult | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    async function readReport() {
      let analysis: RepoAnalysis;
      try {
        const response = await fetch(`/api/analyze?${query}&summary=0`, { signal });
        const data = await response.json();
        if (!data.success) throw new Error(data.error || "Failed to analyze repository");
        analysis = data.data;
      } catch (error) {
        if (!signal.aborted) {
          const message = error instanceof Error ? error.message : "Network error";
          setResult({ query, revision, analysis: null, error: message, summaryLoading: false });
        }
        return;
      }

      if (signal.aborted) return;
      setResult({ query, revision, analysis, error: null, summaryLoading: true });

      let summary: AISummary | null = null;
      try {
        const response = await fetch(`/api/ai/overview?${query}&type=summary`, { signal });
        const data = await response.json();
        if (data.success) summary = data.data;
      } catch {
        // The repository report remains usable when its optional AI summary is unavailable.
      }
      if (!signal.aborted) {
        setResult({ query, revision, analysis: { ...analysis, summary }, error: null, summaryLoading: false });
      }
    }

    void readReport();
    return () => controller.abort();
  }, [query, revision]);

  const current = result?.query === query && result.revision === revision ? result : null;
  return {
    analysis: current?.analysis ?? null,
    loading: !current,
    error: current?.error ?? null,
    summaryLoading: current?.summaryLoading ?? false,
    refetch: () => setRevision(value => value + 1),
  };
}
