"use client";

import { useMemo, useState } from "react";
import { Check, Copy } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { buildEmbedSnippet } from "@/lib/embed-snippet";
import type { Chatbot } from "@/lib/types";

export function EmbedCodeDialog({
  chatbot,
  open,
  onOpenChange,
}: {
  chatbot: Chatbot | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [copied, setCopied] = useState(false);

  const snippet = useMemo(() => {
    if (!chatbot) return "";
    return buildEmbedSnippet({
      chatbotId: chatbot.id,
      title: chatbot.name,
    });
  }, [chatbot]);

  const ready = chatbot?.ingest_status === "ready";

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(snippet);
      setCopied(true);
      toast.success("Embed code copied");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Could not copy — select the snippet and copy manually");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Embed on your website</DialogTitle>
          <DialogDescription>
            Paste this snippet before the closing{" "}
            <code className="text-xs">&lt;/body&gt;</code> tag. Visitors will
            see a floating chat launcher.
          </DialogDescription>
        </DialogHeader>

        {!ready ? (
          <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
            Ingest is not ready yet. Run ingest and wait for Ready before
            embedding — the chat API may return errors until then.
          </p>
        ) : (
          <p className="text-sm text-muted-foreground">
            Add each customer site origin to <code>CORS_ORIGINS</code> on the
            API (e.g. <code>https://example.com</code>) so browsers can call
            the chat endpoint.
          </p>
        )}

        <Textarea
          readOnly
          className="min-h-[140px] font-mono text-xs"
          value={snippet}
          aria-label="Embed code snippet"
        />

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
          <Button type="button" onClick={() => void copy()} disabled={!snippet}>
            {copied ? (
              <>
                <Check className="size-4" />
                Copied
              </>
            ) : (
              <>
                <Copy className="size-4" />
                Copy code
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
