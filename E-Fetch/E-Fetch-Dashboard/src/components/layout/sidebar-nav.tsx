"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bot, Building2 } from "lucide-react";

import { cn } from "@/lib/utils";

const links = [
  { href: "/companies", label: "Companies", icon: Building2 },
  { href: "/chatbots", label: "Chatbots", icon: Bot },
];

export function SidebarNav() {
  const pathname = usePathname();

  return (
    <nav className="flex flex-col gap-1 p-3">
      <p className="px-3 py-2 text-xs font-medium text-sidebar-foreground/50">
        Menu
      </p>
      {links.map(({ href, label, icon: Icon }) => {
        const active = pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            className={cn(
              "flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
              active
                ? "bg-sidebar-accent text-sidebar-accent-foreground"
                : "text-sidebar-foreground/75 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground",
            )}
          >
            <Icon
              className={cn(
                "size-4 shrink-0",
                active ? "text-sidebar-primary" : "text-sidebar-foreground/50",
              )}
            />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
