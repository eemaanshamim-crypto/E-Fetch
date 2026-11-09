"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Copy, Filter, Pencil } from "lucide-react";
import { toast } from "sonner";

import { DashboardCard } from "@/components/shared/dashboard-card";
import { Button } from "@/components/ui/button";
import {
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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

export function RecentTenantsTable({
  companies,
  chatbots,
}: {
  companies: Company[];
  chatbots: Chatbot[];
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

  const rows = [...companies]
    .sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
    )
    .slice(0, 8);

  return (
    <DashboardCard>
      <CardHeader className="flex flex-row items-center justify-between gap-4">
        <div>
          <CardTitle className="text-lg text-slate-900">Recent tenants</CardTitle>
          <CardDescription>Latest companies on the platform</CardDescription>
        </div>
        <Link
          href="/companies"
          className="inline-flex h-8 items-center justify-center rounded-lg border border-indigo-200 bg-white px-3 text-sm font-medium text-indigo-700 hover:bg-indigo-50"
        >
          View all
        </Link>
      </CardHeader>
      <CardContent>
        {rows.length === 0 ? (
          <p className="text-sm text-slate-500">No companies yet.</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Company</TableHead>
                <TableHead className="text-right">Chatbots</TableHead>
                <TableHead>Created</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((company) => (
                <TableRow key={company.id}>
                  <TableCell className="font-medium text-slate-800">
                    {company.name}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {botCountByCompany[company.id] ?? 0}
                  </TableCell>
                  <TableCell className="text-slate-600">
                    {formatDate(company.created_at)}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        aria-label="Copy company ID"
                        onClick={() => {
                          void navigator.clipboard.writeText(company.id);
                          toast.success("Company ID copied");
                        }}
                      >
                        <Copy className="size-4" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        aria-label="Filter chatbots by company"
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
      </CardContent>
    </DashboardCard>
  );
}
