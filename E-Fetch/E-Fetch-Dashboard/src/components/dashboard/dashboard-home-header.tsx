"use client";

import { Plus, Search } from "lucide-react";
import { useState } from "react";

import { EFetchLogoMark } from "@/components/brand/efetch-logo";
import { CreateCompanyDialog } from "@/components/companies/create-company-dialog";
import { ApiHealthIndicator } from "@/components/layout/api-health-indicator";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { HealthState } from "@/hooks/use-api-health";

export function DashboardHomeHeader({
  search,
  onSearchChange,
  onCompanyCreated,
  healthState,
  latencyMs,
}: {
  search: string;
  onSearchChange: (value: string) => void;
  onCompanyCreated: () => void;
  healthState: HealthState;
  latencyMs: number | null;
}) {
  const [createOpen, setCreateOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-[#F8FAFC]/95 px-6 py-4 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-col items-stretch gap-4 lg:flex-row lg:items-center lg:gap-5">
          <div className="flex min-w-0 shrink-0 items-center gap-3 lg:w-[220px]">
            <EFetchLogoMark size={40} halo />
            <div className="min-w-0">
              <p className="type-label">E-Fetch</p>
              <h1 className="type-page-title truncate">Overview</h1>
            </div>
          </div>

          <HomeSearchField
            search={search}
            onSearchChange={onSearchChange}
            className="w-full min-w-0 flex-1"
          />

          <div className="flex shrink-0 flex-wrap items-center justify-end gap-3">
            <Button
              type="button"
              className="btn-brand h-10 gap-1.5 rounded-xl px-4 text-sm font-medium"
              onClick={() => setCreateOpen(true)}
            >
              <Plus className="size-4" />
              New Company
            </Button>
            <div className="flex items-center gap-2">
              <ApiHealthIndicator />
              {healthState === "online" && latencyMs != null ? (
                <span className="rounded-full border border-slate-200 bg-white/80 px-2.5 py-1 text-xs font-medium text-slate-600">
                  {latencyMs} ms
                </span>
              ) : null}
            </div>
          </div>
        </div>
      </header>
      <CreateCompanyDialog
        showTrigger={false}
        open={createOpen}
        onOpenChange={setCreateOpen}
        onCreated={() => {
          setCreateOpen(false);
          onCompanyCreated();
        }}
      />
    </>
  );
}

function HomeSearchField({
  search,
  onSearchChange,
  className,
}: {
  search: string;
  onSearchChange: (v: string) => void;
  className?: string;
}) {
  return (
    <div className={className}>
      <div className="pastel-search relative flex h-10 items-center">
        <Search className="pointer-events-none absolute left-3.5 size-4 text-slate-400" />
        <Input
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search anything…"
          className="h-10 rounded-xl border-0 bg-transparent pr-16 pl-10 text-sm font-normal text-slate-800 shadow-none placeholder:text-slate-400 focus-visible:ring-indigo-200"
        />
        <kbd className="pointer-events-none absolute right-3 hidden rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[10px] font-medium text-slate-500 sm:inline">
          ⌘K
        </kbd>
      </div>
    </div>
  );
}
