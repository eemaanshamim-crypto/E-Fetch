"use client";

import { ApiHealthIndicator } from "@/components/layout/api-health-indicator";

export function HeaderBar({ title }: { title: string }) {
  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b bg-background px-6">
      <h1 className="text-lg font-semibold tracking-tight">{title}</h1>
      <ApiHealthIndicator />
    </header>
  );
}
