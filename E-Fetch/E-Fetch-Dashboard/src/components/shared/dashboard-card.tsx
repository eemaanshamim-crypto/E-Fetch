import { cn } from "@/lib/utils";

export function DashboardCard({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
  accent?: "indigo" | "teal" | "violet";
}) {
  return (
    <article className={cn("dashboard-card", className)}>{children}</article>
  );
}
