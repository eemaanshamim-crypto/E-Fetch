"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { EFetchLogoAvatar } from "@/components/shared/logo-avatar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { sendChatMessage } from "@/lib/api/chat";
import { ApiError } from "@/lib/api-client";
import type { ChatSource, Chatbot } from "@/lib/types";

interface ChatTurn {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources?: ChatSource[];
  error?: string;
}

export function TestChatSheet({
  chatbot,
  open,
  onOpenChange,
}: {
  chatbot: Chatbot | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [turns, setTurns] = useState<ChatTurn[]>([]);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) {
      setMessage("");
      setTurns([]);
    }
  }, [open]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [turns, sending]);

  const send = async () => {
    if (!chatbot) return;
    const text = message.trim();
    if (!text) return;

    const userId = crypto.randomUUID();
    setTurns((prev) => [
      ...prev,
      { id: userId, role: "user", content: text },
    ]);
    setMessage("");
    setSending(true);

    try {
      const res = await sendChatMessage(chatbot.id, { message: text });
      setTurns((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: res.reply,
          sources: res.sources,
        },
      ]);
    } catch (err) {
      const detail =
        err instanceof ApiError ? err.message : "Chat request failed";
      toast.error(detail);
      setTurns((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: "",
          error: detail,
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="flex w-full flex-col sm:max-w-2xl"
      >
        <SheetHeader className="space-y-3">
          <div className="flex items-center gap-3">
            <EFetchLogoAvatar size={36} showFullAura />
            <div className="min-w-0 text-left">
              <SheetTitle className="truncate">
                Test chat — {chatbot?.name ?? "Chatbot"}
              </SheetTitle>
              <SheetDescription className="text-left">
                Messages call POST /chatbots/{"{id}"}/chat on your local API.
              </SheetDescription>
            </div>
          </div>
        </SheetHeader>

        <div className="flex items-center justify-between border-b py-2">
          <p className="text-xs text-muted-foreground">
            Status: {chatbot?.ingest_status ?? "—"} · {chatbot?.chunk_count ?? 0}{" "}
            chunks
          </p>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setTurns([])}
          >
            <Trash2 className="size-3.5" />
            Clear
          </Button>
        </div>

        <div className="mx-auto flex min-h-0 w-full max-w-2xl flex-1 flex-col px-2 sm:px-4">
          <div className="flex-1 space-y-3 overflow-y-auto py-4">
            {turns.length === 0 ? (
              <div className="flex flex-col items-center gap-3 py-6 text-center">
                <EFetchLogoAvatar size={48} showFullAura className="opacity-90" />
                <p className="text-sm text-muted-foreground">
                  Ask a question about the ingested site content.
                </p>
              </div>
            ) : null}
            {turns.map((turn) => (
              <div
                key={turn.id}
                className={`flex w-full ${
                  turn.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={
                    turn.role === "user"
                      ? "max-w-[88%] rounded-lg bg-primary px-3 py-2 text-sm text-primary-foreground"
                      : "max-w-[88%] space-y-2 rounded-lg border bg-card px-3 py-2 text-sm"
                  }
                >
                  {turn.error ? (
                    <p className="text-destructive">{turn.error}</p>
                  ) : (
                    <p className="whitespace-pre-wrap">{turn.content}</p>
                  )}
                  {turn.sources && turn.sources.length > 0 ? (
                    <details className="text-xs text-muted-foreground">
                      <summary className="cursor-pointer font-medium">
                        {turn.sources.length} source
                        {turn.sources.length === 1 ? "" : "s"}
                      </summary>
                      <ul className="mt-2 space-y-2">
                        {turn.sources.map((s) => (
                          <li key={`${s.chunk_index}-${s.source_url}`}>
                            <span className="font-mono">#{s.chunk_index}</span>{" "}
                            <a
                              href={s.source_url}
                              target="_blank"
                              rel="noreferrer"
                              className="text-primary hover:underline"
                            >
                              {s.source_url}
                            </a>
                            <p className="mt-1 line-clamp-3">{s.snippet}</p>
                          </li>
                        ))}
                      </ul>
                    </details>
                  ) : null}
                </div>
              </div>
            ))}
            {sending ? (
              <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="size-4 animate-spin" />
                Waiting for reply…
              </div>
            ) : null}
            <div ref={bottomRef} />
          </div>

          <div className="space-y-2 border-t pt-4 pb-1">
            <Label htmlFor="test-message" className="sr-only">
              Message
            </Label>
            <Textarea
              id="test-message"
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Type a test question…"
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  void send();
                }
              }}
            />
            <Button
              className="w-full"
              disabled={sending || !message.trim()}
              onClick={() => void send()}
            >
              Send
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
