"use client";

import { EFetchLogoMark } from "@/components/brand/efetch-logo";
import { HeaderBar } from "@/components/layout/header-bar";
import { SidebarNav } from "@/components/layout/sidebar-nav";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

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
    <div className="flex min-h-screen w-full font-sans">
      <aside className="sidebar-shell relative hidden w-60 shrink-0 md:flex">
        <div className="flex h-16 items-center gap-3 border-b border-slate-200 px-5">
          <EFetchLogoMark size={40} halo />
          <div className="flex min-w-0 flex-col justify-center">
            <span className="text-sm font-semibold tracking-tight text-slate-900">
              E-Fetch
            </span>
            <span className="text-xs font-normal text-slate-500">Dashboard</span>
          </div>
        </div>
        <SidebarNav />
        <footer className="mt-auto border-t border-slate-200 p-4">
          <div className="flex items-center gap-3 overflow-visible">
            <Avatar className="size-9 shrink-0 overflow-hidden border border-slate-200 bg-slate-50 shadow-sm">
              <AvatarFallback className="bg-indigo-50 text-xs font-semibold leading-none text-indigo-700">
                OP
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-slate-800">
                Operator
              </p>
              <p className="text-xs font-normal text-slate-500">
                RAG console · v0.4
              </p>
            </div>
          </div>
        </footer>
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
