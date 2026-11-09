import { fetchJson } from "@/lib/api-client";
import type { Company, CompanyCreate, CompanyUpdate } from "@/lib/types";

export function listCompanies(): Promise<Company[]> {
  return fetchJson<Company[]>("/companies");
}

export function createCompany(body: CompanyCreate): Promise<Company> {
  return fetchJson<Company>("/companies", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export function updateCompany(
  companyId: string,
  body: CompanyUpdate,
): Promise<Company> {
  return fetchJson<Company>(`/companies/${companyId}`, {
    method: "PATCH",
    body: JSON.stringify(body),
  });
}
