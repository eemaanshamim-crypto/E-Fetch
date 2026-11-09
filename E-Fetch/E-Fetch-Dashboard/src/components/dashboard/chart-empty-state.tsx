import type { LucideIcon } from "lucide-react";

export function ChartEmptyState({
  icon: Icon,
  title,
  description,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
}) {
  return (
    <div className="flex h-full min-h-[200px] flex-col items-center justify-center gap-3 px-6 text-center">
      <div className="flex size-12 items-center justify-center rounded-2xl bg-slate-50 text-slate-300">
        <Icon className="size-6" strokeWidth={1.5} aria-hidden />
      </div>
      <div className="space-y-1">
        <p className="text-sm font-medium text-slate-600">{title}</p>
        <p className="max-w-xs text-xs font-normal text-slate-400">
          {description}
        </p>
      </div>
    </div>
  );
}
