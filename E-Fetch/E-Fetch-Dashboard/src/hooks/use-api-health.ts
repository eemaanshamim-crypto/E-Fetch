"use client";

import { useCallback, useEffect, useState } from "react";

import { getHealth } from "@/lib/api/health";

export type HealthState = "checking" | "online" | "offline";

const INTERVAL_MS = 30_000;

export function useApiHealth() {
  const [state, setState] = useState<HealthState>("checking");

  const check = useCallback(async () => {
    try {
      const data = await getHealth();
      setState(data.status === "ok" ? "online" : "offline");
    } catch {
      setState("offline");
    }
  }, []);

  useEffect(() => {
    void check();
    const id = window.setInterval(() => void check(), INTERVAL_MS);
    return () => window.clearInterval(id);
  }, [check]);

  return { state, refresh: check };
}
