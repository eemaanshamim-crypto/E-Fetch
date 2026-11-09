import logging
import threading
from datetime import datetime, timezone

from apscheduler.schedulers.background import BackgroundScheduler

from app.config import settings
from app.crud import chatbot as crud_chatbot
from app.database import SessionLocal
from app.services.ingest import run_ingest_background

logger = logging.getLogger(__name__)

_scheduler: BackgroundScheduler | None = None


def _scheduled_sync_job() -> None:
    db = SessionLocal()
    try:
        bots = crud_chatbot.list_chatbots(db, limit=500)
        for bot in bots:
            if not bot.sync_enabled:
                continue
            if bot.ingest_status in ("pending", "running"):
                continue
            crud_chatbot.set_ingest_status(db, bot, "pending")
            bot.last_sync_scheduled_at = datetime.now(timezone.utc)
            db.commit()
            bot_id = bot.id
            threading.Thread(
                target=run_ingest_background,
                args=(bot_id,),
                kwargs={"mode": "incremental"},
                daemon=True,
            ).start()
    finally:
        db.close()


def start_scheduler() -> BackgroundScheduler:
    global _scheduler
    if _scheduler is not None:
        return _scheduler
    _scheduler = BackgroundScheduler()
    _scheduler.add_job(
        _scheduled_sync_job,
        trigger="interval",
        days=settings.sync_interval_days,
        id="efetch_scheduled_ingest",
        replace_existing=True,
    )
    _scheduler.start()
    logger.info(
        "Scheduled ingest enabled (every %s days)",
        settings.sync_interval_days,
    )
    return _scheduler


def stop_scheduler() -> None:
    global _scheduler
    if _scheduler is not None:
        _scheduler.shutdown(wait=False)
        _scheduler = None
