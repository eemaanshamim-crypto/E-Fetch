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
    <nav className="flex flex-col gap-0.5 p-3">
      <p className="type-label px-3 py-2">Navigation</p>
      {links.map(({ href, label, icon: Icon, exact }) => {
        const active = exact
          ? pathname === href
          : pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            className={cn(
              "flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm transition-colors",
              active ? "nav-link-active" : "nav-link-inactive",
            )}
          >
            <Icon
              className={cn(
                "size-4 shrink-0",
                active ? "text-indigo-600" : "text-slate-400",
              )}
            />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
