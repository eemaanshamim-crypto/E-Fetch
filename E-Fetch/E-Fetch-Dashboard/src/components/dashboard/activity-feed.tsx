"use client";

import { DashboardCard } from "@/components/shared/dashboard-card";
import {
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { ActivityItem } from "@/lib/types";
import { cn } from "@/lib/utils";

function formatWhen(iso: string) {
  try {
    return new Intl.DateTimeFormat(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

const kindStyles: Record<string, string> = {
  company_created: "bg-indigo-100 text-indigo-800",
  chatbot_created: "bg-cyan-100 text-cyan-900",
  ingest_ready: "bg-emerald-100 text-emerald-800",
  chat_query: "bg-violet-100 text-violet-900",
};

export function ActivityFeed({ items }: { items: ActivityItem[] }) {
  return (
    <DashboardCard className="flex h-full flex-col">
      <CardHeader>
        <CardTitle className="text-lg text-slate-900">Recent activity</CardTitle>
        <CardDescription>Companies, ingest, and chat events</CardDescription>
      </CardHeader>
      <CardContent className="max-h-[280px] flex-1 overflow-y-auto pr-1">
        {items.length === 0 ? (
          <p className="text-sm text-slate-500">No activity yet.</p>
        ) : (
          <ul className="space-y-4">
            {items.map((item) => (
              <li key={item.id} className="relative border-l-2 border-indigo-100 pl-4">
                <span
                  className={cn(
                    "mb-1 inline-block rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide",
                    kindStyles[item.kind] ?? "bg-slate-100 text-slate-700",
                  )}
                >
                  {item.kind.replaceAll("_", " ")}
                </span>
                <p className="text-sm font-medium text-slate-800">{item.title}</p>
                {item.detail ? (
                  <p className="text-xs text-slate-500">{item.detail}</p>
                ) : null}
                <time className="mt-1 block text-[11px] text-slate-400">
                  {formatWhen(item.occurred_at)}
                </time>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </DashboardCard>
  );
}
