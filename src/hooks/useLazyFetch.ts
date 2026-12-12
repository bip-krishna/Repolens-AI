"use client";

import { useState, useCallback, useEffect, useRef } from "react";

export function useLazyFetch<T>(url: string) {
  const request = useRef<AbortController | null>(null);
  const [result, setResult] = useState<{
    url: string;
    data: T | null;
    loading: boolean;
    error: string | null;
  } | null>(null);
  const current = result?.url === url ? result : null;
  const fetched = Boolean(current && !current.loading && !current.error);

  useEffect(() => () => {
    request.current?.abort();
    request.current = null;
  }, [url]);

  const fetch_ = useCallback(async () => {
    if (request.current || fetched) return;
    const controller = new AbortController();
    const { signal } = controller;
    request.current = controller;
    setResult({ url, data: null, loading: true, error: null });

    try {
      const response = await fetch(url, { signal });
      const data = await response.json();
      if (!data.success) throw new Error(data.error || "Failed to fetch");
      if (!signal.aborted) setResult({ url, data: data.data, loading: false, error: null });
    } catch (error) {
      if (!signal.aborted) {
        const message = error instanceof Error ? error.message : "Network error";
        setResult({ url, data: null, loading: false, error: message });
      }
    } finally {
      if (request.current === controller) request.current = null;
    }
  }, [url, fetched]);

  return {
    data: current?.data ?? null,
    loading: current?.loading ?? false,
    error: current?.error ?? null,
    fetch: fetch_,
    fetched,
  };
}
