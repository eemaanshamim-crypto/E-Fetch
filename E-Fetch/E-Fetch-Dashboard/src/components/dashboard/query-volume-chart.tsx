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

import { IridescentCard } from "@/components/dashboard/iridescent-card";
import type { DailySeriesPoint } from "@/lib/types";

function formatDay(iso: string) {
  try {
    return new Intl.DateTimeFormat(undefined, {
      month: "short",
      day: "numeric",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function QueryVolumeChart({ series }: { series: DailySeriesPoint[] }) {
  const hasData = series.some((p) => p.requests > 0 || p.tokens > 0);
  const data = series.map((p) => ({ ...p, label: formatDay(p.date) }));

  return (
    <IridescentCard className="h-full min-h-[340px] p-6">
      <div className="mb-4">
        <h2 className="text-lg font-bold text-slate-900">Query & token volume</h2>
        <p className="text-sm text-slate-500">
          Daily RAG traffic over the last 30 days
        </p>
      </div>
      <div className="h-[260px]">
        {!hasData ? (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-center text-sm text-slate-500">
            <p>No chat traffic yet.</p>
            <p className="text-xs text-slate-400">
              Run a test chat from Chatbots to light up this chart.
            </p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="pastelReq" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#dcbade" stopOpacity={0.55} />
                  <stop offset="100%" stopColor="#a8e6cf" stopOpacity={0.08} />
                </linearGradient>
                <linearGradient id="pastelTok" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#ffd3b6" stopOpacity={0.5} />
                  <stop offset="100%" stopColor="#ffaaa5" stopOpacity={0.06} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 11, fill: "#64748b" }}
                tickLine={false}
                axisLine={false}
                interval="preserveStartEnd"
              />
              <YAxis yAxisId="L" tick={{ fontSize: 11 }} width={32} />
              <YAxis yAxisId="R" orientation="right" tick={{ fontSize: 11 }} width={40} />
              <Tooltip
                contentStyle={{
                  borderRadius: 16,
                  border: "1px solid #f1f5f9",
                  boxShadow: "0 12px 32px -8px rgb(220 186 238 / 0.35)",
                }}
              />
              <Area
                yAxisId="L"
                type="monotone"
                dataKey="requests"
                name="Queries"
                stroke="#b794f6"
                fill="url(#pastelReq)"
                strokeWidth={2}
              />
              <Line
                yAxisId="R"
                type="monotone"
                dataKey="tokens"
                name="Tokens"
                stroke="#56cfcf"
                strokeWidth={2}
                dot={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </IridescentCard>
  );
}
