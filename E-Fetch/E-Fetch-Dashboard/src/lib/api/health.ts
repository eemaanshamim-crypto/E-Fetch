import { fetchOriginJson } from "@/lib/api-client";
import type { HealthResponse } from "@/lib/types";

export function getHealth(): Promise<HealthResponse> {
  return fetchOriginJson<HealthResponse>("/health");
}
