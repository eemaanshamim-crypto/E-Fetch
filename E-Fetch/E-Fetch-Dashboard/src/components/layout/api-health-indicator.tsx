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
          "inline-flex items-center gap-2 rounded-md border px-2.5 py-1 text-xs font-medium",
          state === "online" &&
            "border-success/30 bg-success/10 text-success",
          state === "offline" &&
            "border-destructive/30 bg-destructive/10 text-destructive",
          state === "checking" &&
            "border-border bg-muted text-muted-foreground",
        )}
      >
        <span
          className={cn(
            "size-2 rounded-full",
            state === "online" && "bg-success shadow-[0_0_8px] shadow-success/60",
            state === "offline" && "bg-destructive",
            state === "checking" && "animate-pulse bg-muted-foreground",
          )}
        />
        {label}
      </span>
      <Button
        type="button"
        variant="outline"
        size="icon-sm"
        className="border-border bg-card"
        onClick={() => void refresh()}
        aria-label="Refresh API health"
      >
        <RefreshCw className="size-4" />
      </Button>
    </div>
  );
}
