"use client";

import { RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useApiHealth } from "@/hooks/use-api-health";
import { cn } from "@/lib/utils";

export function ApiHealthIndicator() {
  const { state, refresh } = useApiHealth();

  const label =
    state === "online"
      ? "API connected"
      : state === "offline"
        ? "API unreachable"
        : "Checking API…";

  return (
    <div className="flex items-center gap-2">
      <span
        className={cn(
          "inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold shadow-sm",
          state === "online" &&
            "border-emerald-300/80 bg-emerald-50 text-emerald-800 shadow-emerald-500/20",
          state === "offline" &&
            "border-red-300/80 bg-red-50 text-red-800 shadow-red-500/15",
          state === "checking" &&
            "border-slate-200 bg-slate-50 text-slate-600",
        )}
      >
        <span
          className={cn(
            "size-2.5 rounded-full",
            state === "online" &&
              "bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.9)]",
            state === "offline" &&
              "bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.7)]",
            state === "checking" && "animate-pulse bg-slate-400",
          )}
        />
        {label}
      </span>
      <Button
        type="button"
        variant="outline"
        size="icon-sm"
        className="border-indigo-200 bg-white/80 text-indigo-700 hover:bg-indigo-50"
        onClick={() => void refresh()}
        aria-label="Refresh API health"
      >
        <RefreshCw className="size-4" />
      </Button>
    </div>
  );
}
