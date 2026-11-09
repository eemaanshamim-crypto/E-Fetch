"use client";

import { Layers } from "lucide-react";

import { HeaderBar } from "@/components/layout/header-bar";
import { SidebarNav } from "@/components/layout/sidebar-nav";

export function AppShell({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen w-full bg-background">
      <aside className="hidden w-64 shrink-0 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground md:flex">
        <div className="flex h-16 items-center gap-3 border-b border-sidebar-border px-5">
          <div className="flex size-9 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
            <Layers className="size-5" strokeWidth={2} />
          </div>
          <div className="leading-tight">
            <p className="text-sm font-semibold tracking-tight text-sidebar-foreground">
              E-Fetch
            </p>
            <p className="text-xs text-sidebar-foreground/60">Admin Dashboard</p>
          </div>
        </div>
        <SidebarNav />
        <div className="mt-auto border-t border-sidebar-border p-4 text-xs text-sidebar-foreground/50">
          E-Fetch · v0.5
        </div>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col dashboard-surface">
        <HeaderBar title={title} />
        <main className="flex-1 overflow-auto p-6 md:p-8">
          <div className="mx-auto w-full max-w-7xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
