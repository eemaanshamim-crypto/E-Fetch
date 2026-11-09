"use client";

import { useState } from "react";
import { Copy, Filter, Mail, MapPin, Pencil, Phone } from "lucide-react";
import { toast } from "sonner";

import { CreateCompanyDialog } from "@/components/companies/create-company-dialog";
import { DashboardCard } from "@/components/shared/dashboard-card";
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
import { Textarea } from "@/components/ui/textarea";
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

function optionalField(value: string): string | null {
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function hasContact(company: Company) {
  return Boolean(company.phone || company.email || company.address);
}

function CompanyContactBlock({ company }: { company: Company }) {
  if (!hasContact(company)) {
    return (
      <p className="text-xs text-slate-500 italic">No contact info on file</p>
    );
  }

  return (
    <ul className="space-y-1.5 text-xs text-slate-600">
      {company.email ? (
        <li className="flex items-start gap-2">
          <Mail className="mt-0.5 size-3.5 shrink-0 text-indigo-500" />
          <a
            href={`mailto:${company.email}`}
            className="font-medium text-indigo-600 hover:text-cyan-600 hover:underline"
          >
            {company.email}
          </a>
        </li>
      ) : null}
      {company.phone ? (
        <li className="flex items-start gap-2">
          <Phone className="mt-0.5 size-3.5 shrink-0 text-teal-600" />
          <span>{company.phone}</span>
        </li>
      ) : null}
      {company.address ? (
        <li className="flex items-start gap-2">
          <MapPin className="mt-0.5 size-3.5 shrink-0 text-violet-600" />
          <span className="whitespace-pre-wrap">{company.address}</span>
        </li>
      ) : null}
    </ul>
  );
}

export function CompanyList() {
  const { companies, loading, error, refetch } = useCompanies();
  const { selectedCompanyId, setSelectedCompanyId } = useCompanyFilter();
  const [editing, setEditing] = useState<Company | null>(null);
  const [editName, setEditName] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editAddress, setEditAddress] = useState("");
  const [saving, setSaving] = useState(false);

  const copyId = async (id: string) => {
    await navigator.clipboard.writeText(id);
    toast.success("Company ID copied");
  };

  const openEdit = (company: Company) => {
    setEditing(company);
    setEditName(company.name);
    setEditPhone(company.phone ?? "");
    setEditEmail(company.email ?? "");
    setEditAddress(company.address ?? "");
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
      await updateCompany(editing.id, {
        name: trimmed,
        phone: optionalField(editPhone),
        email: optionalField(editEmail),
        address: optionalField(editAddress),
      });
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
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="page-intro flex-1">
          Manage tenant companies, set an active filter, and launch chatbots from
          the Chatbots view.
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
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {companies.map((company, index) => {
            const isFilter = selectedCompanyId === company.id;
            const accents = ["indigo", "teal", "violet"] as const;
            const accent = accents[index % accents.length];
            return (
              <DashboardCard
                key={company.id}
                accent={accent}
                className={isFilter ? "ring-2 ring-cyan-400/80 ring-offset-2" : ""}
              >
                <Card className="border-0 bg-transparent shadow-none">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base text-slate-900">
                      {company.name}
                    </CardTitle>
                    <CardDescription className="font-mono text-xs">
                      {company.id}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3 text-sm">
                    <p className="text-muted-foreground">
                      Created {formatDate(company.created_at)}
                    </p>
                    <CompanyContactBlock company={company} />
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
                        Edit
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
              </DashboardCard>
            );
          })}
        </div>
      )}

      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Edit company</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="edit-company-name">Name *</Label>
              <Input
                id="edit-company-name"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-company-email">Email</Label>
              <Input
                id="edit-company-email"
                type="email"
                value={editEmail}
                onChange={(e) => setEditEmail(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-company-phone">Phone</Label>
              <Input
                id="edit-company-phone"
                type="tel"
                value={editPhone}
                onChange={(e) => setEditPhone(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-company-address">Address</Label>
              <Textarea
                id="edit-company-address"
                rows={3}
                value={editAddress}
                onChange={(e) => setEditAddress(e.target.value)}
              />
            </div>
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
