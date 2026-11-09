"use client";

import { useState } from "react";
import { Copy, Filter, Mail, MapPin, Pencil, Phone } from "lucide-react";
import { toast } from "sonner";

import { CreateCompanyDialog } from "@/components/companies/create-company-dialog";
import { ErrorAlert } from "@/components/shared/error-alert";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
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
import { cn } from "@/lib/utils";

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
      <p className="text-sm font-normal italic text-slate-500">
        No contact info on file
      </p>
    );
  }

  return (
    <ul className="space-y-1.5 text-sm text-slate-600">
      {company.email ? (
        <li className="flex items-start gap-2">
          <Mail className="mt-0.5 size-3.5 shrink-0 text-indigo-500" />
          <a
            href={`mailto:${company.email}`}
            className="font-medium text-indigo-600 hover:text-indigo-500 hover:underline"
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
    <div className="mx-auto max-w-7xl space-y-6 font-sans">
      <div className="saas-toolbar">
        <p className="saas-page-intro max-w-xl">
          Manage tenant companies, set an active filter, and launch chatbots from
          the Chatbots view.
        </p>
        <CreateCompanyDialog onCreated={() => void refetch()} />
      </div>

      {error ? <ErrorAlert message={error} /> : null}

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <Skeleton key={n} className="h-52 w-full rounded-2xl" />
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
              <article
                key={company.id}
                className={cn(
                  "saas-card",
                  isFilter && "ring-2 ring-indigo-200 ring-offset-2",
                )}
              >
                <h2 className="type-card-title">{company.name}</h2>
                <p className="type-body mt-1 truncate font-mono text-xs text-slate-400">
                  {company.id}
                </p>
                <p className="type-body mt-3">
                  Created {formatDate(company.created_at)}
                </p>
                <div className="mt-3">
                  <CompanyContactBlock company={company} />
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="rounded-xl border-slate-200 bg-white hover:bg-slate-50"
                    onClick={() => void copyId(company.id)}
                  >
                    <Copy className="size-3.5" />
                    Copy ID
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="rounded-xl border-slate-200 bg-white hover:bg-slate-50"
                    onClick={() => openEdit(company)}
                  >
                    <Pencil className="size-3.5" />
                    Edit
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant={isFilter ? "default" : "secondary"}
                    className="rounded-xl"
                    onClick={() =>
                      setSelectedCompanyId(isFilter ? null : company.id)
                    }
                  >
                    <Filter className="size-3.5" />
                    {isFilter ? "Clear filter" : "Filter chatbots"}
                  </Button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="font-sans sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="type-card-title text-lg">
              Edit company
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <EditField
              id="edit-company-name"
              label="Name *"
              value={editName}
              onChange={setEditName}
            />
            <EditField
              id="edit-company-email"
              label="Email"
              type="email"
              value={editEmail}
              onChange={setEditEmail}
            />
            <EditField
              id="edit-company-phone"
              label="Phone"
              type="tel"
              value={editPhone}
              onChange={setEditPhone}
            />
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
            <Button variant="outline" className="rounded-xl" onClick={() => setEditing(null)}>
              Cancel
            </Button>
            <Button
              disabled={saving}
              className="rounded-xl"
              onClick={() => void saveEdit()}
            >
              {saving ? "Saving…" : "Save"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function EditField({
  id,
  label,
  value,
  onChange,
  type = "text",
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}
