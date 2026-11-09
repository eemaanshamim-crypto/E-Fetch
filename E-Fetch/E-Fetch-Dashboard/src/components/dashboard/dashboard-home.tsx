"use client";

import { useMemo, useState } from "react";

import { ActivityFeed } from "@/components/dashboard/activity-feed";
import { CompanyDonutChart } from "@/components/dashboard/company-donut-chart";
import { DashboardHomeHeader } from "@/components/dashboard/dashboard-home-header";
import { MetricCardsRow } from "@/components/dashboard/metric-cards-row";
import { PipelineGoalsCard } from "@/components/dashboard/pipeline-goals-card";
import { QueryVolumeChart } from "@/components/dashboard/query-volume-chart";
import { RecentTenantsTable } from "@/components/dashboard/recent-tenants-table";
import { ErrorAlert } from "@/components/shared/error-alert";
import { Skeleton } from "@/components/ui/skeleton";
import { useDashboardOverview } from "@/hooks/use-dashboard-overview";
import type { AnalyticsOverview, PipelineMetrics } from "@/lib/types";

const EMPTY_PIPELINE: PipelineMetrics = {
  pct_chatbots_ready: 0,
  avg_chunk_count: 0,
  avg_chat_latency_ms_7d: null,
  knowledge_ready_pct: 0,
};

export function DashboardHome() {
  const [search, setSearch] = useState("");
  const {
    overview,
    companies,
    chatbots,
    overviewError,
    entitiesError,
    loading,
    refetch,
    health,
  } = useDashboardOverview();

  const activeChatbots = useMemo(
    () => chatbots.filter((b) => b.ingest_status === "ready").length,
    [chatbots],
  );

  const sparkRequests = useMemo(() => {
    const tail = overview?.daily_series.slice(-7) ?? [];
    return tail.length
      ? tail.map((p) => p.requests)
      : [0, 0, 0, 0, 0, 0, 0];
  }, [overview]);

  const sparkTokens = useMemo(() => {
    const tail = overview?.daily_series.slice(-7) ?? [];
    return tail.length ? tail.map((p) => p.tokens) : [0, 0, 0, 0, 0, 0, 0];
  }, [overview]);

  const companyCount =
    overview?.totals.company_count ?? companies.length;

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC]">
      <DashboardHomeHeader
        search={search}
        onSearchChange={setSearch}
        onCompanyCreated={() => void refetch()}
        healthState={health.state}
        latencyMs={health.latencyMs}
      />

      <div className="mx-auto w-full max-w-7xl flex-1 space-y-6 px-4 py-6 md:px-8 md:py-8">
        {overviewError ? (
          <ErrorAlert
            message={`Analytics offline or empty — ${overviewError}. KPIs fall back to company/chatbot lists where possible.`}
          />
        ) : null}
        {entitiesError ? (
          <ErrorAlert message={`Could not load tenants: ${entitiesError}`} />
        ) : null}

        {loading ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-40 rounded-3xl" />
            ))}
          </div>
        ) : (
          <MetricCardsRow
            totals={overview?.totals ?? null}
            companyCount={companyCount}
            activeChatbots={activeChatbots}
            totalChatbots={chatbots.length}
            healthState={health.state}
            healthLatencyMs={health.latencyMs}
            sparkRequests={sparkRequests}
            sparkTokens={sparkTokens}
            loading={false}
          />
        )}

        <ChartsSection loading={loading} overview={overview} />

        <div className="grid gap-6 lg:grid-cols-5">
          {loading && !entitiesError ? (
            <Skeleton className="h-72 rounded-3xl lg:col-span-3" />
          ) : (
            <div className="lg:col-span-3">
              <RecentTenantsTable
                companies={companies}
                chatbots={chatbots}
                search={search}
              />
            </div>
          )}
          {loading ? (
            <Skeleton className="h-72 rounded-3xl lg:col-span-2" />
          ) : (
            <div className="lg:col-span-2">
              <ActivityFeed items={overview?.recent_activity ?? []} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ChartsSection({
  loading,
  overview,
}: {
  loading: boolean;
  overview: AnalyticsOverview | null;
}) {
  if (loading) {
    return (
      <div className="grid gap-6 lg:grid-cols-3">
        <Skeleton className="h-[380px] rounded-3xl lg:col-span-2" />
        <div className="flex flex-col gap-6">
          <Skeleton className="h-[260px] rounded-3xl" />
          <Skeleton className="h-[280px] rounded-3xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="lg:col-span-2">
        <QueryVolumeChart series={overview?.daily_series ?? []} />
      </div>
      <div className="flex flex-col gap-6">
        <CompanyDonutChart rows={overview?.queries_by_company ?? []} />
        <PipelineGoalsCard pipeline={overview?.pipeline ?? EMPTY_PIPELINE} />
      </div>
    </div>
  );
}
