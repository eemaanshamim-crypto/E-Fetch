"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { DashboardCard } from "@/components/shared/dashboard-card";
import {
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { DailySeriesPoint } from "@/lib/types";

function formatDay(iso: string) {
  try {
    const d = new Date(iso);
    return new Intl.DateTimeFormat(undefined, {
      month: "short",
      day: "numeric",
    }).format(d);
  } catch {
    return iso;
  }
}

export function QueryVolumeChart({
  series,
}: {
  series: DailySeriesPoint[];
}) {
  const hasData = series.some((p) => p.requests > 0 || p.tokens > 0);
  const data = series.map((p) => ({
    ...p,
    label: formatDay(p.date),
  }));

  return (
    <DashboardCard className="h-full min-h-[320px]">
      <CardHeader>
        <CardTitle className="text-lg text-slate-900">Query volume</CardTitle>
        <CardDescription>
          Daily RAG chat requests and token usage (last 30 days)
        </CardDescription>
      </CardHeader>
      <CardContent className="h-[260px] pb-4">
        {!hasData ? (
          <p className="flex h-full items-center justify-center text-sm text-slate-500">
            Run a test chat from Chatbots to populate analytics.
          </p>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="requestsFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--color-chart-1)" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="var(--color-chart-1)" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" className="stroke-slate-200" />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 11 }}
                tickLine={false}
                axisLine={false}
                interval="preserveStartEnd"
              />
              <YAxis yAxisId="left" tick={{ fontSize: 11 }} width={36} />
              <YAxis
                yAxisId="right"
                orientation="right"
                tick={{ fontSize: 11 }}
                width={44}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: "0.75rem",
                  border: "1px solid var(--border)",
                }}
              />
              <Area
                yAxisId="left"
                type="monotone"
                dataKey="requests"
                name="Requests"
                stroke="var(--color-chart-1)"
                fill="url(#requestsFill)"
                strokeWidth={2}
              />
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="tokens"
                name="Tokens"
                stroke="var(--color-chart-2)"
                strokeWidth={2}
                dot={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </DashboardCard>
  );
}
