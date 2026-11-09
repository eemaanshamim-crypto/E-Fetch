"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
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
import type { QueriesByCompany } from "@/lib/types";

export function CompanyDistributionChart({
  rows,
}: {
  rows: QueriesByCompany[];
}) {
  const hasQueries = rows.some((r) => r.request_count > 0);
  const data = [...rows]
    .sort((a, b) => b.request_count - a.request_count)
    .slice(0, 8)
    .map((r) => ({
      name:
        r.company_name.length > 18
          ? `${r.company_name.slice(0, 16)}…`
          : r.company_name,
      count: r.request_count,
    }));

  return (
    <DashboardCard className="h-full">
      <CardHeader>
        <CardTitle className="text-lg text-slate-900">Queries by tenant</CardTitle>
        <CardDescription>Chat volume grouped by company</CardDescription>
      </CardHeader>
      <CardContent className="h-[220px] pb-4">
        {!hasQueries || data.length === 0 ? (
          <p className="flex h-full items-center justify-center text-sm text-slate-500">
            No chat traffic yet — tenants appear here after first query.
          </p>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} layout="vertical" margin={{ left: 4, right: 12 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 11 }} />
              <YAxis
                type="category"
                dataKey="name"
                width={88}
                tick={{ fontSize: 10 }}
              />
              <Tooltip />
              <Bar
                dataKey="count"
                name="Queries"
                fill="var(--color-chart-3)"
                radius={[0, 6, 6, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </DashboardCard>
  );
}
