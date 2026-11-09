"use client";

import { useState } from "react";
import { Code2, ExternalLink, MessageSquare, Pencil } from "lucide-react";

import { ChatbotFormDialog } from "@/components/chatbots/chatbot-form-dialog";
import { EmbedCodeDialog } from "@/components/chatbots/embed-code-dialog";
import { IngestStatusBadge } from "@/components/chatbots/ingest-status-badge";
import {
  TriggerIncrementalSyncButton,
  TriggerIngestButton,
} from "@/components/chatbots/trigger-ingest-button";
import { Button } from "@/components/ui/button";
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
  const [embedOpen, setEmbedOpen] = useState(false);

  useIngestPolling(chatbot, onPatch);

  const chatReady = chatbot.ingest_status === "ready";

  return (
    <>
      <article className="saas-card">
        <div className="flex flex-row items-start justify-between gap-2">
          <div className="min-w-0">
            <h2 className="type-card-title truncate">{chatbot.name}</h2>
            <p className="type-body mt-0.5 capitalize">{chatbot.business_type}</p>
          </div>
          <IngestStatusBadge status={chatbot.ingest_status} />
        </div>

        <a
          href={chatbot.website_url}
          target="_blank"
          rel="noreferrer"
          className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-indigo-600 transition-colors hover:text-indigo-500 hover:underline"
        >
          {chatbot.website_url}
          <ExternalLink className="size-3.5" />
        </a>

        <dl className="mt-4 grid grid-cols-2 gap-2 text-sm text-slate-500">
          <div>
            <dt className="font-medium text-slate-700">Pages crawled</dt>
            <dd className="font-semibold tabular-nums text-slate-900">
              {chatbot.ingest_status === "running" &&
              chatbot.ingest_progress_pages != null
                ? `${chatbot.ingest_progress_pages}…`
                : chatbot.pages_crawled}
            </dd>
          </div>
          <div>
            <dt className="font-medium text-slate-700">Chunks</dt>
            <dd className="font-semibold tabular-nums text-slate-900">
              {chatbot.chunk_count}
            </dd>
          </div>
          <div>
            <dt className="font-medium text-slate-700">Crawl limits</dt>
            <dd>
              {chatbot.crawl_max_pages ?? "default"} pg · depth{" "}
              {chatbot.crawl_max_depth ?? "default"}
            </dd>
          </div>
          <div>
            <dt className="font-medium text-slate-700">Last ingested</dt>
            <dd>{formatDate(chatbot.last_ingested_at)}</dd>
          </div>
        </dl>

        {chatbot.ingest_error ? (
          <p className="mt-3 text-sm text-destructive">{chatbot.ingest_error}</p>
        ) : null}

        <div className="mt-4 flex flex-wrap gap-2">
          <TriggerIngestButton chatbot={chatbot} onTriggered={onPatch} />
          <TriggerIncrementalSyncButton chatbot={chatbot} onTriggered={onPatch} />
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="rounded-xl border-slate-200 bg-white hover:bg-slate-50"
            onClick={() => setEditOpen(true)}
          >
            <Pencil className="size-3.5" />
            Edit
          </Button>
          <Button
            type="button"
            size="sm"
            variant={chatReady ? "default" : "secondary"}
            className="rounded-xl"
            disabled={!chatReady}
            onClick={() => onTestChat(chatbot)}
          >
            <MessageSquare className="size-3.5" />
            Test chat
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="rounded-xl border-slate-200 bg-white hover:bg-slate-50"
            disabled={!chatReady}
            title={
              chatReady
                ? undefined
                : "Embed is available when ingest status is Ready"
            }
            onClick={() => setEmbedOpen(true)}
          >
            <Code2 className="size-3.5" />
            Embed code
          </Button>
        </div>
      </article>

      <ChatbotFormDialog
        mode="edit"
        open={editOpen}
        onOpenChange={setEditOpen}
        companyId={chatbot.company_id}
        chatbot={chatbot}
        onSaved={onRefresh}
      />

      <EmbedCodeDialog
        chatbot={chatbot}
        open={embedOpen}
        onOpenChange={setEmbedOpen}
      />
    </>
  );
}
