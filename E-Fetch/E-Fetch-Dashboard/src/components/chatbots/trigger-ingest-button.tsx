"use client";

import { Loader2, Play } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { triggerIngest } from "@/lib/api/chatbots";
import { ApiError } from "@/lib/api-client";
import type { Chatbot } from "@/lib/types";

export function TriggerIngestButton({
  chatbot,
  onTriggered,
  disabled,
}: {
  chatbot: Chatbot;
  onTriggered: (patch: Partial<Chatbot> & { id: string }) => void;
  disabled?: boolean;
}) {
  const busy =
    chatbot.ingest_status === "pending" || chatbot.ingest_status === "running";

  const run = async () => {
    try {
      const res = await triggerIngest(chatbot.id);
      onTriggered({
        id: chatbot.id,
        ingest_status: res.status as Chatbot["ingest_status"],
      });
      toast.success("Ingest started", { description: chatbot.name });
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Ingest failed");
    }
  };

  return (
    <Button
      type="button"
      size="sm"
      variant="outline"
      className="rounded-xl border-slate-200 bg-white text-slate-800 hover:bg-slate-50"
      disabled={disabled || busy}
      onClick={() => void run()}
    >
      {busy ? (
        <Loader2 className="size-3.5 animate-spin" />
      ) : (
        <Play className="size-3.5" />
      )}
      Trigger ingest
    </Button>
  );
}
