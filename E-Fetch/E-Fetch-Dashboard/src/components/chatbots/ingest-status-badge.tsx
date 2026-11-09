import { Badge } from "@/components/ui/badge";
import type { IngestStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

const styles: Record<IngestStatus, string> = {
  idle:
    "border-slate-300 bg-slate-100 text-slate-700 shadow-sm shadow-slate-400/20",
  pending:
    "border-amber-300 bg-gradient-to-r from-amber-100 to-yellow-100 text-amber-900 shadow-sm shadow-amber-400/30",
  running:
    "border-sky-300 bg-gradient-to-r from-sky-100 to-blue-100 text-blue-900 shadow-sm shadow-blue-400/30 animate-pulse",
  ready:
    "border-emerald-300 bg-gradient-to-r from-emerald-100 to-teal-100 text-emerald-900 shadow-sm shadow-emerald-400/35",
  failed:
    "border-red-300 bg-gradient-to-r from-red-100 to-rose-100 text-red-900 shadow-sm shadow-red-400/30",
};

export function IngestStatusBadge({ status }: { status: IngestStatus }) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "rounded-lg font-sans text-xs font-medium capitalize tracking-wide",
        styles[status],
      )}
    >
      {status}
    </Badge>
  );
}
