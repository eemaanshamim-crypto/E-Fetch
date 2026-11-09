from datetime import date, datetime

from pydantic import BaseModel


class AnalyticsTotals(BaseModel):
    company_count: int
    chatbot_count: int
    active_chatbots: int
    chat_requests_7d: int
    chat_requests_prev_7d: int
    pct_change_week: float | None


class DailySeriesPoint(BaseModel):
    date: date
    requests: int
    tokens: int


class QueriesByCompany(BaseModel):
    company_id: str
    company_name: str
    request_count: int


class PipelineMetrics(BaseModel):
    pct_chatbots_ready: float
    avg_chunk_count: float
    avg_chat_latency_ms_7d: float | None
    knowledge_ready_pct: float


class ActivityItem(BaseModel):
    id: str
    kind: str
    title: str
    detail: str | None
    occurred_at: datetime


class AnalyticsOverview(BaseModel):
    totals: AnalyticsTotals
    daily_series: list[DailySeriesPoint]
    queries_by_company: list[QueriesByCompany]
    pipeline: PipelineMetrics
    recent_activity: list[ActivityItem]
