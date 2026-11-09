import { getApiOrigin } from "@/lib/env";
import { ApiError } from "@/lib/api-client";
import type { HealthResponse } from "@/lib/types";

export type HealthCheckResult = {
  data: HealthResponse;
  latencyMs: number;
};

export async function getHealth(): Promise<HealthCheckResult> {
  const url = `${getApiOrigin()}/health`;
  const start = performance.now();
  const response = await fetch(url);
  const latencyMs = Math.round(performance.now() - start);
  if (!response.ok) {
    throw new ApiError(response.status, response.statusText);
  }
  const data = (await response.json()) as HealthResponse;
  return { data, latencyMs };
}
