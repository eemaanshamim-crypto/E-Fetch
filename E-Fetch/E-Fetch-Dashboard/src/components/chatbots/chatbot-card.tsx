"use client";

import { useState } from "react";
import { ExternalLink, MessageSquare, Pencil } from "lucide-react";

import { ChatbotFormDialog } from "@/components/chatbots/chatbot-form-dialog";
import { IngestStatusBadge } from "@/components/chatbots/ingest-status-badge";
import { TriggerIngestButton } from "@/components/chatbots/trigger-ingest-button";
import { DashboardCard } from "@/components/shared/dashboard-card";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useIngestPolling } from "@/hooks/use-ingest-polling";
import type { Chatbot } from "@/lib/types";

function formatDate(iso: string | null) {
  if (!iso) return "—";
  try {
    return new Intl.DateTimeFormat(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function ChatbotCard({
  chatbot,
  onPatch,
  onRefresh,
  onTestChat,
}: {
  chatbot: Chatbot;
  onPatch: (patch: Partial<Chatbot> & { id: string }) => void;
  onRefresh: () => void;
  onTestChat: (chatbot: Chatbot) => void;
}) {
  const [editOpen, setEditOpen] = useState(false);

  useIngestPolling(chatbot, onPatch);

  const chatReady = chatbot.ingest_status === "ready";

  return (
    <>
      <DashboardCard accent="teal">
      <Card className="border-0 bg-transparent shadow-none">
        <CardHeader className="flex flex-row items-start justify-between gap-2 space-y-0 pb-2">
          <div className="min-w-0">
            <CardTitle className="truncate text-base">{chatbot.name}</CardTitle>
            <CardDescription className="capitalize">
              {chatbot.business_type}
            </CardDescription>
          </div>
          <IngestStatusBadge status={chatbot.ingest_status} />
        </CardHeader>
        <CardContent className="space-y-4 text-sm">
          <a
            href={chatbot.website_url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 font-medium text-indigo-600 hover:text-cyan-600 hover:underline"
          >
            {chatbot.website_url}
            <ExternalLink className="size-3.5" />
          </a>

          <dl className="grid grid-cols-2 gap-2 text-xs text-muted-foreground">
            <div>
              <dt className="font-medium text-foreground">Chunks</dt>
              <dd>{chatbot.chunk_count}</dd>
            </div>
            <div>
              <dt className="font-medium text-foreground">Last ingested</dt>
              <dd>{formatDate(chatbot.last_ingested_at)}</dd>
            </div>
          </dl>

          {chatbot.ingest_error ? (
            <p className="text-xs text-destructive">{chatbot.ingest_error}</p>
          ) : null}

          <div className="flex flex-wrap gap-2">
            <TriggerIngestButton chatbot={chatbot} onTriggered={onPatch} />
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => setEditOpen(true)}
            >
              <Pencil className="size-3.5" />
              Edit
            </Button>
            <Button
              type="button"
              size="sm"
              variant={chatReady ? "default" : "secondary"}
              disabled={!chatReady}
              onClick={() => onTestChat(chatbot)}
            >
              <MessageSquare className="size-3.5" />
              Test chat
            </Button>
          </div>
        </CardContent>
      </Card>
      </DashboardCard>

      <ChatbotFormDialog
        mode="edit"
        open={editOpen}
        onOpenChange={setEditOpen}
        companyId={chatbot.company_id}
        chatbot={chatbot}
        onSaved={onRefresh}
      />
    </>
  );
}
