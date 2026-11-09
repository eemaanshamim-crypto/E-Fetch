export interface ChatSource {
  chunk_index: number;
  source_url: string;
  snippet: string;
}

export interface ChatResponse {
  reply: string;
  sources: ChatSource[];
}

export interface ChatTurn {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources?: ChatSource[];
  error?: string;
}

export interface WidgetConfig {
  chatbotId: string;
  apiBase: string;
  title: string;
}
