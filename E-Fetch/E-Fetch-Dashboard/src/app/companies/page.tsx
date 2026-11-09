import { AppShell } from "@/components/layout/app-shell";
import { CompanyList } from "@/components/companies/company-list";

export default function CompaniesPage() {
  return (
    <AppShell title="Companies">
      <CompanyList />
    </AppShell>
  );
}
