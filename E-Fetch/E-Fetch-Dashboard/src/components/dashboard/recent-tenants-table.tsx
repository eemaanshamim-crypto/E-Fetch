"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Copy, Filter, Pencil } from "lucide-react";
import { toast } from "sonner";

import { IridescentCard } from "@/components/dashboard/iridescent-card";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useCompanyFilter } from "@/context/company-filter-context";
import type { Chatbot, Company } from "@/lib/types";

function formatDate(iso: string) {
  try {
    return new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(
      new Date(iso),
    );
  } catch {
    return iso;
  }
}

function truncateId(id: string) {
  if (id.length <= 14) return id;
  return `${id.slice(0, 8)}…${id.slice(-4)}`;
}

export function RecentTenantsTable({
  companies,
  chatbots,
  search,
}: {
  companies: Company[];
  chatbots: Chatbot[];
  search: string;
}) {
  const router = useRouter();
  const { setSelectedCompanyId } = useCompanyFilter();

  const botCountByCompany = chatbots.reduce<Record<string, number>>(
    (acc, bot) => {
      acc[bot.company_id] = (acc[bot.company_id] ?? 0) + 1;
      return acc;
    },
    {},
  );

  const readyByCompany = chatbots.reduce<Record<string, number>>((acc, bot) => {
    if (bot.ingest_status === "ready") {
      acc[bot.company_id] = (acc[bot.company_id] ?? 0) + 1;
    }
    return acc;
  }, {});

  const q = search.trim().toLowerCase();
  const rows = [...companies]
    .filter(
      (c) =>
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.id.toLowerCase().includes(q),
    )
    .sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
    )
    .slice(0, 10);

  return (
    <IridescentCard className="overflow-hidden p-0">
      <div className="border-b border-slate-100 px-6 py-4">
        <h2 className="type-card-title">Recent tenants</h2>
        <p className="mt-0.5 text-sm font-normal text-slate-500">
          Companies, IDs, and bot counts
        </p>
      </div>
      <div className="px-2 pb-4">
        {rows.length === 0 ? (
          <p className="px-4 py-8 text-center text-sm text-slate-500">
            {q ? "No tenants match your search." : "No companies yet."}
          </p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>Company</TableHead>
                <TableHead>Tenant ID</TableHead>
                <TableHead>Created</TableHead>
                <TableHead className="text-right">Active bots</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((company) => (
                <TableRow key={company.id}>
                  <TableCell className="font-medium text-slate-900">
                    {company.name}
                  </TableCell>
                  <TableCell>
                    <code
                      className="rounded-lg bg-slate-50 px-2 py-1 text-xs text-slate-600"
                      title={company.id}
                    >
                      {truncateId(company.id)}
                    </code>
                  </TableCell>
                  <TableCell className="text-slate-600">
                    {formatDate(company.created_at)}
                  </TableCell>
                  <TableCell className="text-right tabular-nums text-slate-700">
                    {readyByCompany[company.id] ?? 0}
                    <span className="text-slate-400">
                      {" "}
                      / {botCountByCompany[company.id] ?? 0}
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-0.5">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        aria-label="Copy tenant ID"
                        onClick={() => {
                          void navigator.clipboard.writeText(company.id);
                          toast.success("Tenant ID copied");
                        }}
                      >
                        <Copy className="size-4" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        aria-label="Filter chatbots"
                        onClick={() => {
                          setSelectedCompanyId(company.id);
                          router.push("/chatbots");
                        }}
                      >
                        <Filter className="size-4" />
                      </Button>
                      <Link
                        href="/companies"
                        className="inline-flex size-8 items-center justify-center rounded-md text-slate-600 hover:bg-slate-100"
                        aria-label="Edit on companies page"
                      >
                        <Pencil className="size-4" />
                      </Link>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>
    </IridescentCard>
  );
}
