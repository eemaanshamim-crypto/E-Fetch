"use client";

import { useState } from "react";
import { Copy, Filter, Pencil } from "lucide-react";
import { toast } from "sonner";

import { CreateCompanyDialog } from "@/components/companies/create-company-dialog";
import { ErrorAlert } from "@/components/shared/error-alert";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useCompanyFilter } from "@/context/company-filter-context";
import { updateCompany } from "@/lib/api/companies";
import { ApiError } from "@/lib/api-client";
import type { Company } from "@/lib/types";
import { useCompanies } from "@/hooks/use-companies";

function formatDate(iso: string) {
  try {
    return new Intl.DateTimeFormat(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function CompanyList() {
  const { companies, loading, error, refetch } = useCompanies();
  const { selectedCompanyId, setSelectedCompanyId } = useCompanyFilter();
  const [editing, setEditing] = useState<Company | null>(null);
  const [editName, setEditName] = useState("");
  const [saving, setSaving] = useState(false);

  const copyId = async (id: string) => {
    await navigator.clipboard.writeText(id);
    toast.success("Company ID copied");
  };

  const openEdit = (company: Company) => {
    setEditing(company);
    setEditName(company.name);
  };

  const saveEdit = async () => {
    if (!editing) return;
    const trimmed = editName.trim();
    if (!trimmed) {
      toast.error("Name cannot be empty");
      return;
    }
    setSaving(true);
    try {
      await updateCompany(editing.id, { name: trimmed });
      toast.success("Company updated");
      setEditing(null);
      void refetch();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Update failed");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <p className="text-sm text-muted-foreground">
          Manage tenant companies. Use a company filter on the Chatbots page.
        </p>
        <CreateCompanyDialog onCreated={() => void refetch()} />
      </div>

      {error ? <ErrorAlert message={error} /> : null}

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2">
          {[1, 2].map((n) => (
            <Skeleton key={n} className="h-36 w-full rounded-xl" />
          ))}
        </div>
      ) : companies.length === 0 ? (
        <EmptyState
          title="No companies yet"
          description="Create your first company to start adding chatbots."
          action={<CreateCompanyDialog onCreated={() => void refetch()} />}
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {companies.map((company) => {
            const isFilter = selectedCompanyId === company.id;
            return (
              <Card key={company.id} className={isFilter ? "ring-2 ring-primary" : ""}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">{company.name}</CardTitle>
                  <CardDescription className="font-mono text-xs">
                    {company.id}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <p className="text-muted-foreground">
                    Created {formatDate(company.created_at)}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => void copyId(company.id)}
                    >
                      <Copy className="size-3.5" />
                      Copy ID
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => openEdit(company)}
                    >
                      <Pencil className="size-3.5" />
                      Rename
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant={isFilter ? "default" : "secondary"}
                      onClick={() =>
                        setSelectedCompanyId(isFilter ? null : company.id)
                      }
                    >
                      <Filter className="size-3.5" />
                      {isFilter ? "Clear filter" : "Filter chatbots"}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rename company</DialogTitle>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="edit-company-name">Name</Label>
            <Input
              id="edit-company-name"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditing(null)}>
              Cancel
            </Button>
            <Button disabled={saving} onClick={() => void saveEdit()}>
              {saving ? "Saving…" : "Save"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
