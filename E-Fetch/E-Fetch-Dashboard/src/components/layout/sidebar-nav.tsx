"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bot, Building2, LayoutDashboard } from "lucide-react";

import { cn } from "@/lib/utils";

const links = [
  { href: "/", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/companies", label: "Companies", icon: Building2 },
  { href: "/chatbots", label: "Chatbots", icon: Bot },
];

export function SidebarNav() {
  const pathname = usePathname();

  return (
    <nav className="relative flex flex-col gap-1 p-3">
      <p className="px-3 py-2 text-[10px] font-semibold uppercase tracking-widest text-slate-500">
        Navigation
      </p>
      {links.map(({ href, label, icon: Icon, exact }) => {
        const active = exact
          ? pathname === href
          : pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            className={cn(
              "relative flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition-all",
              active
                ? "bg-gradient-to-r from-indigo-600/90 to-cyan-600/80 text-white shadow-lg shadow-cyan-900/30"
                : "text-slate-300 hover:bg-white/10 hover:text-white",
            )}
          >
            {active ? (
              <span
                className="absolute -left-3 top-1/2 h-6 w-1 -translate-y-1/2 rounded-full bg-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.8)]"
                aria-hidden
              />
            ) : null}
            <Icon
              className={cn(
                "size-4 shrink-0",
                active ? "text-cyan-100" : "text-slate-400",
              )}
            />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
