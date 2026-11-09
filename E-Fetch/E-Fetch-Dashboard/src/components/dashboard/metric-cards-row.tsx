"use client";

import { Activity, Bot, Building2, MessageSquare } from "lucide-react";

import { IridescentCard } from "@/components/dashboard/iridescent-card";
import { MiniSparkline } from "@/components/dashboard/mini-sparkline";
import { Badge } from "@/components/ui/badge";
import type { HealthState } from "@/hooks/use-api-health";
import type { AnalyticsTotals } from "@/lib/types";
import { cn } from "@/lib/utils";

function trendBadge(pct: number | null | undefined) {
  if (pct == null) return null;
  const up = pct >= 0;
  return (
    <Badge
      variant="outline"
      className={cn(
        "border-0 text-[10px] font-semibold",
        up ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700",
      )}
    >
      {up ? "+" : ""}
      {pct.toFixed(1)}% WoW
    </Badge>
  );
}

export function MetricCardsRow({
  totals,
  companyCount,
  activeChatbots,
  totalChatbots,
  healthState,
  healthLatencyMs,
  sparkRequests,
  sparkTokens,
  loading,
}: {
  totals: AnalyticsTotals | null;
  companyCount: number;
  activeChatbots: number;
  totalChatbots: number;
  healthState: HealthState;
  healthLatencyMs: number | null;
  sparkRequests: number[];
  sparkTokens: number[];
  loading: boolean;
}) {
  const cards = [
    {
      title: "Tenant companies",
      value: loading ? "—" : String(companyCount),
      icon: Building2,
      glow: "pink" as const,
      spark: sparkRequests.map((_, i) => companyCount * (0.85 + (i % 3) * 0.05)),
      extra: null,
    },
    {
      title: "Active chatbots",
      value: loading ? "—" : String(activeChatbots),
      subtitle: `${totalChatbots} total`,
      icon: Bot,
      glow: "cyan" as const,
      spark: sparkTokens.length ? sparkTokens : [0, 0, 0, 0, 0, 0, 0],
      extra: null,
    },
    {
      title: "RAG queries (7d)",
      value: loading ? "—" : String(totals?.chat_requests_7d ?? 0),
      icon: MessageSquare,
      glow: "lavender" as const,
      spark: sparkRequests,
      extra: !loading ? trendBadge(totals?.pct_change_week) : null,
    },
    {
      title: "System health",
      value:
        healthState === "checking"
          ? "…"
          : healthState === "online"
            ? "Online"
            : "Offline",
      subtitle:
        healthLatencyMs != null ? `${healthLatencyMs} ms latency` : "Health check",
      icon: Activity,
      glow: "yellow" as const,
      spark: sparkRequests.map(() =>
        healthLatencyMs != null ? healthLatencyMs : 0,
      ),
      extra: null,
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => {
        const { title, value, icon: Icon, glow, spark, extra } = card;
        const subtitle = "subtitle" in card ? card.subtitle : undefined;
        return (
        <IridescentCard key={title} glow={glow} className="p-5">
          <div className="flex items-start justify-between gap-2">
            <div
              className="rounded-2xl bg-slate-50 p-2.5 text-slate-700"
              style={{
                boxShadow: "0 4px 16px -6px rgb(220 186 238 / 0.35)",
              }}
            >
              <Icon className="size-5" />
            </div>
            {extra}
          </div>
          <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-slate-400">
            {title}
          </p>
          <p className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
            {value}
          </p>
          {subtitle ? (
            <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>
          ) : null}
          <div className="mt-3">
            <MiniSparkline
              data={spark.length >= 2 ? spark : [0, 0, 0, 0, 0, 0, 0]}
              accent={glow}
            />
          </div>
        </IridescentCard>
        );
      })}
    </div>
  );
}
