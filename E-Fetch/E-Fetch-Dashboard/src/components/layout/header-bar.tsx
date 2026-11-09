"use client";

import { ApiHealthIndicator } from "@/components/layout/api-health-indicator";

export function HeaderBar({ title }: { title: string }) {
  return (
    <header className="sticky top-0 z-10 flex min-h-16 shrink-0 items-center justify-between border-b border-slate-200 bg-[#F8FAFC]/95 px-6 py-4 backdrop-blur-md">
      <div>
        <p className="type-label">Control center</p>
        <h1 className="type-page-title mt-0.5">{title}</h1>
      </div>
      <ApiHealthIndicator />
    </header>
  );
}
