import { Badge } from "@/components/ui/badge";
import type { IngestStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

const styles: Record<IngestStatus, string> = {
  idle: "bg-slate-100 text-slate-700 border-slate-200",
  pending: "bg-amber-100 text-amber-900 border-amber-200",
  running: "bg-blue-100 text-blue-900 border-blue-200",
  ready: "bg-emerald-100 text-emerald-900 border-emerald-200",
  failed: "bg-red-100 text-red-900 border-red-200",
};

export function IngestStatusBadge({ status }: { status: IngestStatus }) {
  return (
    <Badge variant="outline" className={cn("capitalize", styles[status])}>
      {status}
    </Badge>
  );
}
