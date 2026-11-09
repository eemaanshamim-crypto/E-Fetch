import { DashboardHome } from "@/components/dashboard/dashboard-home";
import { AppShell } from "@/components/layout/app-shell";

export default function HomePage() {
  return (
    <AppShell title="Dashboard" variant="overview">
      <DashboardHome />
    </AppShell>
  );
}
