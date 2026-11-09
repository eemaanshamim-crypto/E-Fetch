import { fetchJson } from "@/lib/api-client";
import type { ChatRequest, ChatResponse } from "@/lib/types";

export function sendChatMessage(
  chatbotId: string,
  body: ChatRequest,
): Promise<ChatResponse> {
  return fetchJson<ChatResponse>(`/chatbots/${chatbotId}/chat`, {
    method: "POST",
    body: JSON.stringify(body),
  });
}
