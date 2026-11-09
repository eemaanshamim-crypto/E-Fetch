export type IngestStatus =
  | "idle"
  | "pending"
  | "running"
  | "ready"
  | "failed";

export type CrawlMode =
  | "sitemap_only"
  | "links_only"
  | "sitemap_then_links";

export type IngestMode = "full" | "incremental";

export interface Company {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  address: string | null;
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
  pages_crawled: number;
  crawl_max_pages: number | null;
  crawl_max_depth: number | null;
  crawl_mode: CrawlMode | null;
  sync_enabled: boolean;
  ingest_progress_pages: number | null;
  last_ingested_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface IngestTriggerResponse {
  chatbot_id: string;
  status: string;
  mode: IngestMode;
}

export interface IngestStatusRead {
  chatbot_id: string;
  ingest_status: IngestStatus;
  ingest_error: string | null;
  chunk_count: number;
  pages_crawled: number;
  ingest_progress_pages: number | null;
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
  phone?: string | null;
  email?: string | null;
  address?: string | null;
}

export interface CompanyUpdate {
  name?: string;
  phone?: string | null;
  email?: string | null;
  address?: string | null;
}

export interface ChatbotCreate {
  name: string;
  website_url: string;
  business_type: string;
  crawl_max_pages?: number | null;
  crawl_max_depth?: number | null;
  crawl_mode?: CrawlMode | null;
  sync_enabled?: boolean | null;
}

export interface ChatbotUpdate {
  name?: string;
  website_url?: string;
  business_type?: string;
  crawl_max_pages?: number | null;
  crawl_max_depth?: number | null;
  crawl_mode?: CrawlMode | null;
  sync_enabled?: boolean | null;
}

export interface ChatRequest {
  message: string;
}

export interface AnalyticsTotals {
  company_count: number;
  chatbot_count: number;
  active_chatbots: number;
  chat_requests_7d: number;
  chat_requests_prev_7d: number;
  pct_change_week: number | null;
}

export interface DailySeriesPoint {
  date: string;
  requests: number;
  tokens: number;
}

export interface QueriesByCompany {
  company_id: string;
  company_name: string;
  request_count: number;
}

export interface PipelineMetrics {
  pct_chatbots_ready: number;
  avg_chunk_count: number;
  avg_chat_latency_ms_7d: number | null;
  knowledge_ready_pct: number;
}

export interface ActivityItem {
  id: string;
  kind: string;
  title: string;
  detail: string | null;
  occurred_at: string;
}

export interface AnalyticsOverview {
  totals: AnalyticsTotals;
  daily_series: DailySeriesPoint[];
  queries_by_company: QueriesByCompany[];
  pipeline: PipelineMetrics;
  recent_activity: ActivityItem[];
}
