from __future__ import annotations

from collections import defaultdict
from datetime import UTC, date, datetime, timedelta

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models.chat_request_log import ChatRequestLog
from app.models.chatbot import Chatbot
from app.models.company import Company
from app.schemas.analytics import (
    ActivityItem,
    AnalyticsOverview,
    AnalyticsTotals,
    DailySeriesPoint,
    PipelineMetrics,
    QueriesByCompany,
)


def build_analytics_overview(db: Session) -> AnalyticsOverview:
    now = datetime.now(UTC)
    week_start = now - timedelta(days=7)
    prev_week_start = now - timedelta(days=14)
    series_start = now - timedelta(days=29)

    company_count = db.scalar(select(func.count()).select_from(Company)) or 0
    chatbot_count = db.scalar(select(func.count()).select_from(Chatbot)) or 0
    active_chatbots = (
        db.scalar(
            select(func.count())
            .select_from(Chatbot)
            .where(Chatbot.ingest_status == "ready")
        )
        or 0
    )

    chat_requests_7d = _count_requests_since(db, week_start)
    chat_requests_prev_7d = _count_requests_between(db, prev_week_start, week_start)
    pct_change = _pct_change(chat_requests_7d, chat_requests_prev_7d)

    daily_series = _daily_series(db, series_start, now)
    queries_by_company = _queries_by_company(db)
    pipeline = _pipeline_metrics(db, week_start)
    recent_activity = _recent_activity(db, limit=20)

    return AnalyticsOverview(
        totals=AnalyticsTotals(
            company_count=company_count,
            chatbot_count=chatbot_count,
            active_chatbots=active_chatbots,
            chat_requests_7d=chat_requests_7d,
            chat_requests_prev_7d=chat_requests_prev_7d,
            pct_change_week=pct_change,
        ),
        daily_series=daily_series,
        queries_by_company=queries_by_company,
        pipeline=pipeline,
        recent_activity=recent_activity,
    )


def _count_requests_since(db: Session, since: datetime) -> int:
    return (
        db.scalar(
            select(func.count())
            .select_from(ChatRequestLog)
            .where(ChatRequestLog.created_at >= since)
        )
        or 0
    )


def _count_requests_between(db: Session, start: datetime, end: datetime) -> int:
    return (
        db.scalar(
            select(func.count())
            .select_from(ChatRequestLog)
            .where(
                ChatRequestLog.created_at >= start,
                ChatRequestLog.created_at < end,
            )
        )
        or 0
    )


def _pct_change(current: int, previous: int) -> float | None:
    if previous == 0:
        return 100.0 if current > 0 else None
    return round(((current - previous) / previous) * 100.0, 1)


def _daily_series(db: Session, start: date | datetime, end: datetime) -> list[DailySeriesPoint]:
    if isinstance(start, datetime):
        start_date = start.date()
    else:
        start_date = start
    end_date = end.date()

    rows = db.execute(
        select(
            func.date(ChatRequestLog.created_at),
            func.count(),
            func.coalesce(func.sum(ChatRequestLog.total_tokens), 0),
        )
        .where(ChatRequestLog.created_at >= start)
        .group_by(func.date(ChatRequestLog.created_at))
    ).all()

    by_day: dict[date, tuple[int, int]] = {
        row[0]: (int(row[1]), int(row[2])) for row in rows
    }

    series: list[DailySeriesPoint] = []
    day = start_date
    while day <= end_date:
        requests, tokens = by_day.get(day, (0, 0))
        series.append(DailySeriesPoint(date=day, requests=requests, tokens=tokens))
        day += timedelta(days=1)
    return series


def _queries_by_company(db: Session) -> list[QueriesByCompany]:
    companies = db.scalars(select(Company).order_by(Company.name)).all()
    counts_rows = db.execute(
        select(
            ChatRequestLog.company_id,
            func.count(),
        ).group_by(ChatRequestLog.company_id)
    ).all()
    counts = {row[0]: int(row[1]) for row in counts_rows}
    return [
        QueriesByCompany(
            company_id=c.id,
            company_name=c.name,
            request_count=counts.get(c.id, 0),
        )
        for c in companies
    ]


def _pipeline_metrics(db: Session, week_start: datetime) -> PipelineMetrics:
    chatbots = db.scalars(select(Chatbot)).all()
    total = len(chatbots)
    if total == 0:
        return PipelineMetrics(
            pct_chatbots_ready=0.0,
            avg_chunk_count=0.0,
            avg_chat_latency_ms_7d=None,
            knowledge_ready_pct=0.0,
        )

    ready = sum(1 for b in chatbots if b.ingest_status == "ready")
    knowledge_ready = sum(
        1 for b in chatbots if b.ingest_status == "ready" and b.chunk_count > 0
    )
    avg_chunks = sum(b.chunk_count for b in chatbots) / total

    avg_latency = db.scalar(
        select(func.avg(ChatRequestLog.latency_ms)).where(
            ChatRequestLog.created_at >= week_start
        )
    )

    return PipelineMetrics(
        pct_chatbots_ready=round((ready / total) * 100.0, 1),
        avg_chunk_count=round(avg_chunks, 1),
        avg_chat_latency_ms_7d=round(float(avg_latency), 1) if avg_latency else None,
        knowledge_ready_pct=round((knowledge_ready / total) * 100.0, 1),
    )


def _recent_activity(db: Session, limit: int) -> list[ActivityItem]:
    events: list[ActivityItem] = []

    for company in db.scalars(select(Company)).all():
        events.append(
            ActivityItem(
                id=f"company-{company.id}",
                kind="company_created",
                title=f"Company '{company.name}' created",
                detail=company.id,
                occurred_at=_as_utc(company.created_at),
            )
        )

    for bot in db.scalars(select(Chatbot)).all():
        events.append(
            ActivityItem(
                id=f"chatbot-{bot.id}",
                kind="chatbot_created",
                title=f"Chatbot '{bot.name}' added",
                detail=bot.business_type,
                occurred_at=_as_utc(bot.created_at),
            )
        )
        if bot.ingest_status == "ready" and bot.last_ingested_at:
            events.append(
                ActivityItem(
                    id=f"ingest-{bot.id}-{bot.last_ingested_at.isoformat()}",
                    kind="ingest_ready",
                    title=f"Ingest completed for '{bot.name}'",
                    detail=f"{bot.chunk_count} chunks",
                    occurred_at=_as_utc(bot.last_ingested_at),
                )
            )

    for log in db.scalars(
        select(ChatRequestLog).order_by(ChatRequestLog.created_at.desc()).limit(50)
    ):
        events.append(
            ActivityItem(
                id=f"chat-{log.id}",
                kind="chat_query",
                title="Chat query executed",
                detail=f"Chatbot {log.chatbot_id[:8]}… · {log.latency_ms}ms",
                occurred_at=_as_utc(log.created_at),
            )
        )

    events.sort(key=lambda e: e.occurred_at, reverse=True)
    return events[:limit]


def _as_utc(dt: datetime) -> datetime:
    if dt.tzinfo is None:
        return dt.replace(tzinfo=UTC)
    return dt
