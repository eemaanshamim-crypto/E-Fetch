import { AppShell } from "@/components/layout/app-shell";
import { DashboardHome } from "@/components/dashboard/dashboard-home";

export default function HomePage() {
  return (
    <AppShell title="Dashboard">
      <DashboardHome />
    </AppShell>
  );
}
