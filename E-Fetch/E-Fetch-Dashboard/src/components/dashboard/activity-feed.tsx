"use client";

import { IridescentCard } from "@/components/dashboard/iridescent-card";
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
  company_created: "border-l-[#ffaaa5] bg-rose-50/50",
  chatbot_created: "border-l-[#a8e6cf] bg-emerald-50/40",
  ingest_ready: "border-l-[#ffd3b6] bg-amber-50/50",
  chat_query: "border-l-[#dcbade] bg-violet-50/50",
};

export function ActivityFeed({ items }: { items: ActivityItem[] }) {
  return (
    <IridescentCard className="flex max-h-[420px] flex-col p-6">
      <div className="mb-4 shrink-0">
        <h2 className="type-card-title">Activity timeline</h2>
        <p className="mt-0.5 text-sm font-normal text-slate-500">
          Creation, ingest, and queries
        </p>
      </div>
      <ul className="min-h-0 flex-1 overflow-y-auto pr-1">
        {items.length === 0 ? (
          <p className="text-sm text-slate-500">
            Events from the API will stream here as you onboard tenants.
          </p>
        ) : (
          items.map((item) => (
            <li
              key={item.id}
              className={cn(
                "mb-3 rounded-2xl border border-slate-100 border-l-4 px-4 py-3 last:mb-0",
                kindStyles[item.kind] ?? "border-l-slate-300 bg-white",
              )}
            >
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                {item.kind.replaceAll("_", " ")}
              </p>
              <p className="mt-0.5 text-sm font-semibold text-slate-800">
                {item.title}
              </p>
              {item.detail ? (
                <p className="mt-0.5 text-xs text-slate-500">{item.detail}</p>
              ) : null}
              <time className="mt-2 block text-[11px] text-slate-400">
                {formatWhen(item.occurred_at)}
              </time>
            </li>
          ))
        )}
      </ul>
    </IridescentCard>
  );
}
