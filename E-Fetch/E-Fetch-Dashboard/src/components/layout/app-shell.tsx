"use client";

import { EFetchLogoMark, EFetchLogoPeeking } from "@/components/brand/efetch-logo";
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
    <div className="flex min-h-screen w-full">
      <aside className="relative hidden w-60 shrink-0 flex-col overflow-visible border-r border-indigo-950/50 bg-gradient-to-b from-slate-900 via-slate-900 to-indigo-950 pb-12 shadow-xl shadow-indigo-950/40 md:flex">
        <div
          className="pointer-events-none absolute inset-0 overflow-hidden bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-cyan-500/10 via-transparent to-transparent"
          aria-hidden
        />
        <div className="relative flex h-[4.25rem] items-center gap-3 border-b border-white/10 px-5">
          <EFetchLogoMark size={44} />
          <div className="min-w-0 leading-tight">
            <p className="text-base font-bold tracking-tight text-white">
              E-Fetch
            </p>
            <p className="text-[11px] font-medium uppercase tracking-widest text-cyan-300/90">
              Dashboard
            </p>
          </div>
        </div>
        <div className="relative min-h-0 flex-1 overflow-y-auto overflow-x-visible">
          <SidebarNav />
        </div>
        <div className="relative z-10 mt-auto overflow-visible border-t border-white/10 px-4 pb-5 pt-3">
          <p className="relative z-10 text-center text-[11px] text-slate-400">
            RAG ops console · v0.4
          </p>
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-[58%]">
            <EFetchLogoPeeking width={104} />
          </div>
        </div>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col dashboard-surface">
        <HeaderBar title={title} />
        <main className="flex-1 overflow-auto p-6 md:p-8">{children}</main>
      </div>
    </div>
  );
}
