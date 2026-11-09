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
          "inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium",
          state === "online" &&
            "border-emerald-200 bg-emerald-50 text-emerald-800",
          state === "offline" && "border-red-200 bg-red-50 text-red-800",
          state === "checking" && "border-muted bg-muted text-muted-foreground",
        )}
      >
        <span
          className={cn(
            "size-2 rounded-full",
            state === "online" && "bg-emerald-500",
            state === "offline" && "bg-red-500",
            state === "checking" && "bg-muted-foreground animate-pulse",
          )}
        />
        {label}
      </span>
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        onClick={() => void refresh()}
        aria-label="Refresh API health"
      >
        <RefreshCw className="size-4" />
      </Button>
    </div>
  );
}
