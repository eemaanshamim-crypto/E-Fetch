"use client";

import { useCallback, useEffect, useState } from "react";

import { useApiHealth } from "@/hooks/use-api-health";
import { getAnalyticsOverview } from "@/lib/api/analytics";
import { listChatbots } from "@/lib/api/chatbots";
import { listCompanies } from "@/lib/api/companies";
import { ApiError } from "@/lib/api-client";
import type { AnalyticsOverview, Chatbot, Company } from "@/lib/types";

export function useDashboardOverview() {
  const health = useApiHealth();
  const [overview, setOverview] = useState<AnalyticsOverview | null>(null);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [chatbots, setChatbots] = useState<Chatbot[]>([]);
  const [overviewError, setOverviewError] = useState<string | null>(null);
  const [entitiesError, setEntitiesError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const refetch = useCallback(async () => {
    setLoading(true);
    setOverviewError(null);
    setEntitiesError(null);

    const [overviewResult, companiesResult, chatbotsResult] =
      await Promise.allSettled([
        getAnalyticsOverview(),
        listCompanies(),
        listChatbots(),
      ]);

    if (overviewResult.status === "fulfilled") {
      setOverview(overviewResult.value);
    } else {
      const message =
        overviewResult.reason instanceof ApiError
          ? overviewResult.reason.message
          : "Failed to load analytics";
      setOverview(null);
      setOverviewError(message);
    }

    let entitiesFailed = false;
    if (companiesResult.status === "fulfilled") {
      setCompanies(companiesResult.value);
    } else {
      entitiesFailed = true;
    }
    if (chatbotsResult.status === "fulfilled") {
      setChatbots(chatbotsResult.value);
    } else {
      entitiesFailed = true;
    }
    if (entitiesFailed) {
      setEntitiesError("Failed to load companies or chatbots");
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    void refetch();
  }, [refetch]);

  return {
    overview,
    companies,
    chatbots,
    overviewError,
    entitiesError,
    loading,
    refetch,
    health,
  };
}
