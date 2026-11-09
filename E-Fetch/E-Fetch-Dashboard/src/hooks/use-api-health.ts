"use client";

import { useCallback, useEffect, useState } from "react";

import { getHealth } from "@/lib/api/health";

export type HealthState = "checking" | "online" | "offline";

const INTERVAL_MS = 30_000;

export function useApiHealth() {
  const [state, setState] = useState<HealthState>("checking");
  const [latencyMs, setLatencyMs] = useState<number | null>(null);

  const check = useCallback(async () => {
    try {
      const { data, latencyMs: measured } = await getHealth();
      setLatencyMs(measured);
      setState(data.status === "ok" ? "online" : "offline");
    } catch {
      setLatencyMs(null);
      setState("offline");
    }
  }, []);

  useEffect(() => {
    void check();
    const id = window.setInterval(() => void check(), INTERVAL_MS);
    return () => window.clearInterval(id);
  }, [check]);

  return { state, latencyMs, refresh: check };
}
