"use client";

import { useCallback, useEffect, useState } from "react";

import { listChatbots } from "@/lib/api/chatbots";
import { ApiError } from "@/lib/api-client";
import type { Chatbot } from "@/lib/types";

export function useChatbots(companyId: string | null) {
  const [chatbots, setChatbots] = useState<Chatbot[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await listChatbots(companyId ?? undefined);
      setChatbots(data);
    } catch (err) {
      const message =
        err instanceof ApiError ? err.message : "Failed to load chatbots";
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [companyId]);

  useEffect(() => {
    void refetch();
  }, [refetch]);

  const patchChatbot = useCallback((updated: Chatbot) => {
    setChatbots((prev) =>
      prev.map((item) => (item.id === updated.id ? updated : item)),
    );
  }, []);

  return { chatbots, loading, error, refetch, setChatbots, patchChatbot };
}
