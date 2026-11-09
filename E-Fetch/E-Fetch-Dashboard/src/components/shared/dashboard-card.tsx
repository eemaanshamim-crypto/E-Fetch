import { cn } from "@/lib/utils";

export function DashboardCard({
  className,
  children,
  accent = "indigo",
}: {
  className?: string;
  children: React.ReactNode;
  accent?: "indigo" | "teal" | "violet";
}) {
  const accentBar = {
    indigo: "from-indigo-500 via-violet-500 to-cyan-400",
    teal: "from-teal-500 via-cyan-500 to-sky-400",
    violet: "from-violet-500 via-indigo-500 to-blue-400",
  }[accent];

  return (
    <article
      className={cn(
        "dashboard-card group relative overflow-hidden",
        className,
      )}
    >
      <div
        className={cn(
          "absolute inset-x-0 top-0 h-1 bg-gradient-to-r opacity-90",
          accentBar,
        )}
        aria-hidden
      />
      {children}
    </article>
  );
}
