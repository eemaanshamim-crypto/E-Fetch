"use client";

import { useEffect, useRef } from "react";
import { toast } from "sonner";

import { getIngestStatus } from "@/lib/api/chatbots";
import type { Chatbot, IngestStatus } from "@/lib/types";

const POLL_MS = 2500;
const ACTIVE: IngestStatus[] = ["pending", "running"];

export function useIngestPolling(
  chatbot: Chatbot,
  onUpdate: (patch: Partial<Chatbot> & { id: string }) => void,
) {
  const prevStatus = useRef(chatbot.ingest_status);

  useEffect(() => {
    if (!ACTIVE.includes(chatbot.ingest_status)) {
      return;
    }

    let cancelled = false;

    const poll = async () => {
      try {
        const status = await getIngestStatus(chatbot.id);
        if (cancelled) return;
        onUpdate({
          id: chatbot.id,
          ingest_status: status.ingest_status,
          ingest_error: status.ingest_error,
          chunk_count: status.chunk_count,
          pages_crawled: status.pages_crawled,
          ingest_progress_pages: status.ingest_progress_pages,
          last_ingested_at: status.last_ingested_at,
        });

        if (
          prevStatus.current !== status.ingest_status &&
          status.ingest_status === "ready"
        ) {
          toast.success(`${chatbot.name} ingest finished`, {
            description: `${status.pages_crawled} pages · ${status.chunk_count} chunks`,
          });
        }
        if (
          prevStatus.current !== status.ingest_status &&
          status.ingest_status === "failed"
        ) {
          toast.error(`${chatbot.name} ingest failed`, {
            description: status.ingest_error ?? "Unknown error",
          });
        }
        prevStatus.current = status.ingest_status;
      } catch {
        // keep polling; transient network errors
      }
    };

    void poll();
    const id = window.setInterval(() => void poll(), POLL_MS);
    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, [chatbot.id, chatbot.ingest_status, chatbot.name, onUpdate]);
}
