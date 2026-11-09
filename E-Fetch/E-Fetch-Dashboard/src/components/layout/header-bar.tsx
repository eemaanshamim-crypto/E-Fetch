"use client";

import { ApiHealthIndicator } from "@/components/layout/api-health-indicator";
import { ThemeToggle } from "@/components/layout/theme-toggle";

export function HeaderBar({ title }: { title: string }) {
  return (
    <header className="sticky top-0 z-10 flex h-16 shrink-0 items-center justify-between border-b border-border bg-background/95 px-6 backdrop-blur supports-backdrop-filter:bg-background/80 md:px-8">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          {title}
        </h1>
        <p className="text-sm text-muted-foreground">
          Welcome back. Here&apos;s your E-Fetch workspace.
        </p>
      </div>
      <div className="flex items-center gap-2">
        <ThemeToggle />
        <ApiHealthIndicator />
      </div>
    </header>
  );
}
