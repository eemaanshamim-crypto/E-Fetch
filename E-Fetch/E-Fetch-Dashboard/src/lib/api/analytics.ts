import { fetchJson } from "@/lib/api-client";
import type { AnalyticsOverview } from "@/lib/types";

export function getAnalyticsOverview(): Promise<AnalyticsOverview> {
  return fetchJson<AnalyticsOverview>("/analytics/overview");
}
