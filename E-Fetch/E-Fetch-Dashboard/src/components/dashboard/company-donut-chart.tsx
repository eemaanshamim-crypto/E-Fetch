"use client";

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";

import { ChartEmptyState } from "@/components/dashboard/chart-empty-state";
import { IridescentCard } from "@/components/dashboard/iridescent-card";
import type { QueriesByCompany } from "@/lib/types";
import { PieChart as PieChartIcon } from "lucide-react";

const PASTEL_SEGMENTS = [
  "#a8e6cf",
  "#ffd3b6",
  "#ffaaa5",
  "#dcbade",
  "#c4b5fd",
  "#7dd3fc",
  "#fbcfe8",
  "#fde68a",
];

export function CompanyDonutChart({ rows }: { rows: QueriesByCompany[] }) {
  const data = [...rows]
    .filter((r) => r.request_count > 0)
    .sort((a, b) => b.request_count - a.request_count)
    .slice(0, 8)
    .map((r) => ({
      name:
        r.company_name.length > 20
          ? `${r.company_name.slice(0, 18)}…`
          : r.company_name,
      value: r.request_count,
    }));

  const hasData = data.length > 0;

  return (
    <IridescentCard className="p-6">
      <div className="mb-2">
        <h2 className="type-card-title">Query distribution</h2>
        <p className="mt-0.5 text-sm font-normal text-slate-500">
          Share of volume by tenant
        </p>
      </div>
      <div className="h-[200px]">
        {!hasData ? (
          <ChartEmptyState
            icon={PieChartIcon}
            title="No tenant queries yet"
            description="Tenants appear here after their first RAG query."
          />
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={52}
                outerRadius={78}
                paddingAngle={3}
              >
                {data.map((_, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={PASTEL_SEGMENTS[index % PASTEL_SEGMENTS.length]}
                    stroke="#fff"
                    strokeWidth={2}
                  />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  borderRadius: 16,
                  border: "1px solid #f1f5f9",
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        )}
      </div>
    </IridescentCard>
  );
}
