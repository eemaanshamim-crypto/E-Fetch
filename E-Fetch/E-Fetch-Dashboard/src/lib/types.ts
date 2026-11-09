export type IngestStatus =
  | "idle"
  | "pending"
  | "running"
  | "ready"
  | "failed";

export interface Company {
  id: string;
  name: string;
  created_at: string;
  updated_at: string;
}

export interface Chatbot {
  id: string;
  company_id: string;
  name: string;
  website_url: string;
  business_type: string;
  ingest_status: IngestStatus;
  ingest_error: string | null;
  chunk_count: number;
  last_ingested_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface IngestTriggerResponse {
  chatbot_id: string;
  status: string;
}

export interface IngestStatusRead {
  chatbot_id: string;
  ingest_status: IngestStatus;
  ingest_error: string | null;
  chunk_count: number;
  last_ingested_at: string | null;
}

export interface ChatSource {
  chunk_index: number;
  source_url: string;
  snippet: string;
}

export interface ChatResponse {
  reply: string;
  sources: ChatSource[];
}

export interface HealthResponse {
  status: string;
}

export interface CompanyCreate {
  name: string;
}

export interface CompanyUpdate {
  name?: string;
}

export interface ChatbotCreate {
  name: string;
  website_url: string;
  business_type: string;
}

export interface ChatbotUpdate {
  name?: string;
  website_url?: string;
  business_type?: string;
}

export interface ChatRequest {
  message: string;
}
