"use client";

import { ActivityFeed } from "@/components/dashboard/activity-feed";
import { CompanyDistributionChart } from "@/components/dashboard/company-distribution-chart";
import { MetricCardsRow } from "@/components/dashboard/metric-cards-row";
import { PipelineGoalsCard } from "@/components/dashboard/pipeline-goals-card";
import { QueryVolumeChart } from "@/components/dashboard/query-volume-chart";
import { RecentTenantsTable } from "@/components/dashboard/recent-tenants-table";
import { ErrorAlert } from "@/components/shared/error-alert";
import { Skeleton } from "@/components/ui/skeleton";
import { useDashboardOverview } from "@/hooks/use-dashboard-overview";

export function DashboardHome() {
  const {
    overview,
    companies,
    chatbots,
    overviewError,
    entitiesError,
    loading,
    health,
  } = useDashboardOverview();

  const showPartial =
    !loading && overview == null && companies.length > 0 && !entitiesError;

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6">
      <p className="page-intro">
        Operations overview for tenants, ingest pipeline, and RAG chat traffic —
        backed by the E-Fetch API and chat request logs.
      </p>

      {overviewError ? (
        <ErrorAlert
          message={
            showPartial
              ? `Analytics unavailable: ${overviewError} — showing company data below.`
              : `Analytics unavailable: ${overviewError}`
          }
        />
      ) : null}
      {entitiesError ? (
        <ErrorAlert message={`Data load error: ${entitiesError}`} />
      ) : null}

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))}
        </div>
      ) : (
        <MetricCardsRow
          totals={overview?.totals ?? null}
          healthState={health.state}
          healthLatencyMs={health.latencyMs}
          loading={false}
        />
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          {loading ? (
            <Skeleton className="h-[360px] w-full rounded-xl" />
          ) : overview ? (
            <QueryVolumeChart series={overview.daily_series} />
          ) : (
            <QueryVolumeChart series={[]} />
          )}
        </div>
        <div className="flex flex-col gap-6">
          {loading ? (
            <>
              <Skeleton className="h-[280px] w-full rounded-xl" />
              <Skeleton className="h-[320px] w-full rounded-xl" />
            </>
          ) : overview ? (
            <>
              <CompanyDistributionChart rows={overview.queries_by_company} />
              <PipelineGoalsCard pipeline={overview.pipeline} />
            </>
          ) : (
            <>
              <CompanyDistributionChart rows={[]} />
              <PipelineGoalsCard
                pipeline={{
                  pct_chatbots_ready: 0,
                  avg_chunk_count: 0,
                  avg_chat_latency_ms_7d: null,
                  knowledge_ready_pct: 0,
                }}
              />
            </>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          {loading && entitiesError == null ? (
            <Skeleton className="h-64 w-full rounded-xl" />
          ) : (
            <RecentTenantsTable companies={companies} chatbots={chatbots} />
          )}
        </div>
        <div>
          {loading ? (
            <Skeleton className="h-72 w-full rounded-xl" />
          ) : (
            <ActivityFeed items={overview?.recent_activity ?? []} />
          )}
        </div>
      </div>
    </div>
  );
}
