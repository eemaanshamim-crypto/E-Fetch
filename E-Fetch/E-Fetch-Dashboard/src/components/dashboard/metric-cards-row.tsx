"use client";

import { Activity, Bot, Building2, MessageSquare, Server } from "lucide-react";

import { DashboardCard } from "@/components/shared/dashboard-card";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
        "ml-auto border-0 text-xs font-semibold",
        up
          ? "bg-emerald-50 text-emerald-700"
          : "bg-red-50 text-red-700",
      )}
    >
      {up ? "+" : ""}
      {pct.toFixed(1)}% vs last week
    </Badge>
  );
}

export function MetricCardsRow({
  totals,
  healthState,
  healthLatencyMs,
  loading,
}: {
  totals: AnalyticsTotals | null;
  healthState: HealthState;
  healthLatencyMs: number | null;
  loading: boolean;
}) {
  const cards = [
    {
      title: "Tenant companies",
      value: loading ? "—" : String(totals?.company_count ?? 0),
      subtitle: "Registered organizations",
      icon: Building2,
      accent: "indigo" as const,
      extra: null,
    },
    {
      title: "Active chatbots",
      value: loading ? "—" : String(totals?.active_chatbots ?? 0),
      subtitle: totals
        ? `${totals.chatbot_count} total bots`
        : "Knowledge-ready bots",
      icon: Bot,
      accent: "teal" as const,
      extra: null,
    },
    {
      title: "RAG queries (7d)",
      value: loading ? "—" : String(totals?.chat_requests_7d ?? 0),
      subtitle: totals
        ? `${totals.chat_requests_prev_7d} previous 7 days`
        : "Chat traffic",
      icon: MessageSquare,
      accent: "violet" as const,
      extra: !loading ? trendBadge(totals?.pct_change_week) : null,
    },
    {
      title: "System health",
      value:
        healthState === "checking"
          ? "…"
          : healthState === "online"
            ? "Connected"
            : "Unreachable",
      subtitle:
        healthLatencyMs != null
          ? `${healthLatencyMs} ms health round-trip`
          : "API at configured base URL",
      icon: healthState === "online" ? Activity : Server,
      accent: "indigo" as const,
      extra: (
        <span
          className={cn(
            "ml-auto size-2.5 rounded-full",
            healthState === "online" && "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]",
            healthState === "offline" && "bg-red-500",
            healthState === "checking" && "animate-pulse bg-slate-400",
          )}
        />
      ),
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map(
        ({ title, value, subtitle, icon: Icon, accent, extra }) => (
          <DashboardCard key={title} accent={accent}>
            <Card className="border-0 bg-transparent shadow-none">
              <CardHeader className="flex flex-row items-start gap-3 space-y-0 pb-2">
                <div className="rounded-lg bg-indigo-50 p-2 text-indigo-600">
                  <Icon className="size-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <CardDescription className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    {title}
                  </CardDescription>
                  <CardTitle className="mt-1 text-2xl font-bold text-slate-900">
                    {value}
                  </CardTitle>
                </div>
                {extra}
              </CardHeader>
              <CardContent className="pt-0 text-sm text-slate-600">
                {subtitle}
              </CardContent>
            </Card>
          </DashboardCard>
        ),
      )}
    </div>
  );
}
