import { fetchJson } from "@/lib/api-client";
import type {
  Chatbot,
  ChatbotCreate,
  ChatbotUpdate,
  IngestMode,
  IngestStatusRead,
  IngestTriggerResponse,
} from "@/lib/types";

export function listChatbots(companyId?: string | null): Promise<Chatbot[]> {
  const query =
    companyId != null && companyId !== ""
      ? `?company_id=${encodeURIComponent(companyId)}`
      : "";
  return fetchJson<Chatbot[]>(`/chatbots${query}`);
}

export function createChatbot(
  companyId: string,
  body: ChatbotCreate,
): Promise<Chatbot> {
  return fetchJson<Chatbot>(`/companies/${companyId}/chatbots`, {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export function updateChatbot(
  chatbotId: string,
  body: ChatbotUpdate,
): Promise<Chatbot> {
  return fetchJson<Chatbot>(`/chatbots/${chatbotId}`, {
    method: "PATCH",
    body: JSON.stringify(body),
  });
}

export function triggerIngest(
  chatbotId: string,
  mode: IngestMode = "full",
): Promise<IngestTriggerResponse> {
  const q = `?mode=${encodeURIComponent(mode)}`;
  return fetchJson<IngestTriggerResponse>(`/chatbots/${chatbotId}/ingest${q}`, {
    method: "POST",
  });
}

export function getIngestStatus(chatbotId: string): Promise<IngestStatusRead> {
  return fetchJson<IngestStatusRead>(`/chatbots/${chatbotId}/ingest/status`);
}
