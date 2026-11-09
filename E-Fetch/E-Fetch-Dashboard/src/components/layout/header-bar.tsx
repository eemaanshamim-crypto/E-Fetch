"use client";

import { ApiHealthIndicator } from "@/components/layout/api-health-indicator";

export function HeaderBar({ title }: { title: string }) {
  return (
    <header className="sticky top-0 z-10 flex h-16 shrink-0 items-center justify-between border-b border-slate-200/80 bg-[#F8FAFC]/90 px-6 shadow-sm backdrop-blur-md md:px-8">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-widest text-indigo-500/90">
          Control center
        </p>
        <h1 className="bg-gradient-to-r from-slate-900 via-indigo-900 to-cyan-800 bg-clip-text text-xl font-bold tracking-tight text-transparent">
          {title}
        </h1>
      </div>
      <ApiHealthIndicator />
    </header>
  );
}
