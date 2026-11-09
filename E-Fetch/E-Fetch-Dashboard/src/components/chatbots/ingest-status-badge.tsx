import { Badge } from "@/components/ui/badge";
import type { IngestStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

const styles: Record<IngestStatus, string> = {
  idle: "border-border bg-muted text-muted-foreground",
  pending: "border-warning/40 bg-warning/15 text-warning-foreground",
  running: "border-primary/30 bg-primary/10 text-primary",
  ready: "border-success/40 bg-success/15 text-success",
  failed: "border-destructive/40 bg-destructive/10 text-destructive",
};

export function IngestStatusBadge({ status }: { status: IngestStatus }) {
  return (
    <Badge
      variant="outline"
      className={cn("capitalize font-medium", styles[status])}
    >
      {status}
    </Badge>
  );
}
