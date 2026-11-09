"use client";

import { Loader2, Play, RefreshCw } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { triggerIngest } from "@/lib/api/chatbots";
import { ApiError } from "@/lib/api-client";
import type { Chatbot, IngestMode } from "@/lib/types";

function IngestButtons({
  chatbot,
  onTriggered,
  disabled,
  mode,
}: {
  chatbot: Chatbot;
  onTriggered: (patch: Partial<Chatbot> & { id: string }) => void;
  disabled?: boolean;
  mode: IngestMode;
}) {
  const busy =
    chatbot.ingest_status === "pending" || chatbot.ingest_status === "running";

  const run = async () => {
    try {
      const res = await triggerIngest(chatbot.id, mode);
      onTriggered({
        id: chatbot.id,
        ingest_status: res.status as Chatbot["ingest_status"],
      });
      toast.success(
        mode === "full" ? "Full crawl started" : "Incremental sync started",
        { description: chatbot.name },
      );
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Ingest failed");
    }
  };

  const label = mode === "full" ? "Full crawl" : "Sync";
  const Icon = mode === "full" ? Play : RefreshCw;

  return (
    <Button
      type="button"
      size="sm"
      variant="outline"
      className="rounded-xl border-slate-200 bg-white text-slate-800 hover:bg-slate-50"
      disabled={
        disabled ||
        busy ||
        (mode === "incremental" && chatbot.pages_crawled === 0)
      }
      title={
        mode === "incremental" && chatbot.pages_crawled === 0
          ? "Run a full crawl first"
          : undefined
      }
      onClick={() => void run()}
    >
      {busy ? (
        <Loader2 className="size-3.5 animate-spin" />
      ) : (
        <Icon className="size-3.5" />
      )}
      {label}
    </Button>
  );
}

export function TriggerIngestButton(props: {
  chatbot: Chatbot;
  onTriggered: (patch: Partial<Chatbot> & { id: string }) => void;
  disabled?: boolean;
}) {
  return <IngestButtons {...props} mode="full" />;
}

export function TriggerIncrementalSyncButton(props: {
  chatbot: Chatbot;
  onTriggered: (patch: Partial<Chatbot> & { id: string }) => void;
  disabled?: boolean;
}) {
  return <IngestButtons {...props} mode="incremental" />;
}
