"use client";

import { DashboardCard } from "@/components/shared/dashboard-card";
import {
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { DASHBOARD_TARGETS } from "@/lib/dashboard-targets";
import type { PipelineMetrics } from "@/lib/types";

function latencyProgress(avg: number | null | undefined): number {
  if (avg == null || avg <= 0) return 0;
  return Math.min(
    100,
    (DASHBOARD_TARGETS.maxChatLatencyMs / avg) * 100,
  );
}

function pctProgress(value: number, target: number): number {
  if (target <= 0) return 0;
  return Math.min(100, (value / target) * 100);
}

export function PipelineGoalsCard({ pipeline }: { pipeline: PipelineMetrics }) {
  const goals = [
    {
      label: "Response time",
      hint: `Target ≤ ${DASHBOARD_TARGETS.maxChatLatencyMs} ms (7d avg)`,
      value:
        pipeline.avg_chat_latency_ms_7d != null
          ? `${Math.round(pipeline.avg_chat_latency_ms_7d)} ms`
          : "No chats yet",
      progress: latencyProgress(pipeline.avg_chat_latency_ms_7d),
    },
    {
      label: "Ingest pipeline",
      hint: `${DASHBOARD_TARGETS.chatbotsReadyPct}% chatbots ready`,
      value: `${pipeline.pct_chatbots_ready.toFixed(0)}% ready`,
      progress: pctProgress(
        pipeline.pct_chatbots_ready,
        DASHBOARD_TARGETS.chatbotsReadyPct,
      ),
    },
    {
      label: "Knowledge depth",
      hint: `~${DASHBOARD_TARGETS.minAvgChunksPerBot} chunks per bot`,
      value: `${pipeline.avg_chunk_count.toFixed(1)} avg chunks`,
      progress: pctProgress(
        pipeline.avg_chunk_count,
        DASHBOARD_TARGETS.minAvgChunksPerBot,
      ),
    },
    {
      label: "Knowledge ready",
      hint: "Ready bots with embedded chunks (proxy)",
      value: `${pipeline.knowledge_ready_pct.toFixed(0)}%`,
      progress: pctProgress(
        pipeline.knowledge_ready_pct,
        DASHBOARD_TARGETS.knowledgeReadyPct,
      ),
    },
  ];

  return (
    <DashboardCard className="h-full">
      <CardHeader>
        <CardTitle className="text-lg text-slate-900">Pipeline goals</CardTitle>
        <CardDescription>Live aggregates vs operator targets</CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        {goals.map((goal) => (
          <div key={goal.label} className="space-y-2">
            <div className="flex items-baseline justify-between gap-2">
              <div>
                <p className="text-sm font-semibold text-slate-800">{goal.label}</p>
                <p className="text-xs text-slate-500">{goal.hint}</p>
              </div>
              <span className="text-sm font-medium text-indigo-700">{goal.value}</span>
            </div>
            <Progress value={goal.progress} className="h-2" />
          </div>
        ))}
      </CardContent>
    </DashboardCard>
  );
}
