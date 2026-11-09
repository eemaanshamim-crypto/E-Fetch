"use client";

import { Plus, Search } from "lucide-react";
import { useState } from "react";

import { EFetchLogoMark } from "@/components/brand/efetch-logo";
import { CreateCompanyDialog } from "@/components/companies/create-company-dialog";
import { ApiHealthIndicator } from "@/components/layout/api-health-indicator";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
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
    <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-[#F8FAFC]/90 px-4 py-4 backdrop-blur-xl md:px-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 lg:flex-row lg:items-center lg:gap-6">
        <div className="flex min-w-0 items-center gap-3">
          <EFetchLogoMark size={44} halo />
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
              E-Fetch
            </p>
            <h1 className="truncate text-lg font-bold tracking-tight text-slate-900">
              Operations overview
            </h1>
          </div>
        </div>

        <HomeSearchField
          search={search}
          onSearchChange={onSearchChange}
          className="flex-1"
        />

        <div className="flex shrink-0 items-center justify-end gap-2 sm:gap-3">
          <Button
            type="button"
            className="btn-brand gap-1.5 rounded-2xl px-4"
            onClick={() => setCreateOpen(true)}
          >
            <Plus className="size-4" />
            New Company
          </Button>
          <div className="hidden items-center gap-2 sm:flex">
            <ApiHealthIndicator />
            {healthState === "online" && latencyMs != null ? (
              <span className="rounded-full border border-slate-100 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 shadow-sm">
                {latencyMs} ms
              </span>
            ) : null}
          </div>
          <Avatar className="size-9 border-2 border-white shadow-md ring-2 ring-[rgb(220_186_238/0.4)]">
            <AvatarFallback className="bg-gradient-to-br from-violet-100 to-cyan-100 text-xs font-bold text-slate-700">
              OP
            </AvatarFallback>
          </Avatar>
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
      <div className="pastel-search relative">
        <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-slate-400" />
        <Input
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search anything…"
          className="h-11 rounded-2xl border-0 bg-transparent pr-20 pl-10 text-sm shadow-none focus-visible:ring-violet-200"
        />
        <kbd className="pointer-events-none absolute top-1/2 right-3 hidden -translate-y-1/2 rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[10px] font-medium text-slate-500 sm:inline">
          ⌘K
        </kbd>
      </div>
    </div>
  );
}
