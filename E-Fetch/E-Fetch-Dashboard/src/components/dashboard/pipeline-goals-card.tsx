"use client";

import { IridescentCard } from "@/components/dashboard/iridescent-card";
import {
  Progress,
  ProgressIndicator,
  ProgressTrack,
} from "@/components/ui/progress";
import { DASHBOARD_TARGETS } from "@/lib/dashboard-targets";
import type { PipelineMetrics } from "@/lib/types";

function latencyProgress(avg: number | null | undefined): number {
  if (avg == null || avg <= 0) return 0;
  return Math.min(100, (DASHBOARD_TARGETS.maxChatLatencyMs / avg) * 100);
}

function pctProgress(value: number, target: number): number {
  if (target <= 0) return 0;
  return Math.min(100, (value / target) * 100);
}

export function PipelineGoalsCard({ pipeline }: { pipeline: PipelineMetrics }) {
  const goals = [
    {
      label: "Avg chat latency (7d)",
      value:
        pipeline.avg_chat_latency_ms_7d != null
          ? `${Math.round(pipeline.avg_chat_latency_ms_7d)} ms`
          : "—",
      progress: latencyProgress(pipeline.avg_chat_latency_ms_7d),
      target: `≤ ${DASHBOARD_TARGETS.maxChatLatencyMs} ms`,
    },
    {
      label: "Chunks per bot",
      value: pipeline.avg_chunk_count.toFixed(1),
      progress: pctProgress(
        pipeline.avg_chunk_count,
        DASHBOARD_TARGETS.minAvgChunksPerBot,
      ),
      target: `~${DASHBOARD_TARGETS.minAvgChunksPerBot} avg`,
    },
    {
      label: "Ingest ready",
      value: `${pipeline.pct_chatbots_ready.toFixed(0)}%`,
      progress: pctProgress(
        pipeline.pct_chatbots_ready,
        DASHBOARD_TARGETS.chatbotsReadyPct,
      ),
      target: "Pipeline completion",
    },
    {
      label: "Knowledge ready",
      value: `${pipeline.knowledge_ready_pct.toFixed(0)}%`,
      progress: pctProgress(
        pipeline.knowledge_ready_pct,
        DASHBOARD_TARGETS.knowledgeReadyPct,
      ),
      target: "Embedded knowledge proxy",
    },
  ];

  return (
    <IridescentCard className="p-6">
      <div className="mb-4">
        <h2 className="type-card-title">Pipeline performance</h2>
        <p className="mt-0.5 text-sm font-normal text-slate-500">
          Goals vs live aggregates
        </p>
      </div>
      <div className="space-y-5">
        {goals.map((goal) => (
          <div key={goal.label} className="space-y-2">
            <div className="flex justify-between gap-2 text-sm">
              <div>
                <p className="font-medium text-slate-800">{goal.label}</p>
                <p className="text-xs font-normal text-slate-400">{goal.target}</p>
              </div>
              <span className="font-semibold text-violet-700">{goal.value}</span>
            </div>
            <Progress value={goal.progress} className="w-full gap-0">
              <ProgressTrack className="h-2 bg-slate-100">
                <ProgressIndicator className="bg-gradient-to-r from-[#a8e6cf] via-[#dcbade] to-[#ffaaa5]" />
              </ProgressTrack>
            </Progress>
          </div>
        ))}
      </div>
    </IridescentCard>
  );
}
