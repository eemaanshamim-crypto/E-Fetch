"use client";

import { EFetchLogoMark } from "@/components/brand/efetch-logo";
import { HeaderBar } from "@/components/layout/header-bar";
import { SidebarNav } from "@/components/layout/sidebar-nav";

export function AppShell({
  title,
  children,
  variant = "default",
}: {
  title: string;
  children: React.ReactNode;
  variant?: "default" | "overview";
}) {
  return (
    <div className="flex min-h-screen w-full">
      <aside className="relative hidden w-60 shrink-0 flex-col border-r border-indigo-950/50 bg-gradient-to-b from-slate-900 via-slate-900 to-indigo-950 shadow-xl shadow-indigo-950/40 md:flex">
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-cyan-500/10 via-transparent to-transparent"
          aria-hidden
        />
        <div className="relative flex h-16 items-center gap-3 border-b border-white/10 px-5">
          <EFetchLogoMark size={40} />
          <div className="min-w-0 leading-tight">
            <p className="text-base font-bold tracking-tight text-white">
              E-Fetch
            </p>
            <p className="text-[11px] font-medium uppercase tracking-widest text-cyan-300/90">
              Dashboard
            </p>
          </div>
        </div>
        <SidebarNav />
        <div className="relative mt-auto border-t border-white/10 p-4 text-xs text-slate-400">
          RAG ops console · v0.4
        </div>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col dashboard-surface">
        {variant === "default" ? <HeaderBar title={title} /> : null}
        <main
          className={
            variant === "overview"
              ? "flex-1 overflow-auto p-0"
              : "flex-1 overflow-auto p-6 md:p-8"
          }
        >
          {children}
        </main>
      </div>
    </div>
  );
}
