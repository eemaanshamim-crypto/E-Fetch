from datetime import datetime, timezone

from sqlalchemy.orm import Session

from app.models.crawled_page import CrawledPage


def list_pages_for_chatbot(db: Session, chatbot_id: str) -> list[CrawledPage]:
    return (
        db.query(CrawledPage)
        .filter(CrawledPage.chatbot_id == chatbot_id)
        .all()
    )


def delete_all_pages_for_chatbot(db: Session, chatbot_id: str) -> None:
    db.query(CrawledPage).filter(CrawledPage.chatbot_id == chatbot_id).delete()
    db.commit()


def upsert_page(
    db: Session,
    *,
    chatbot_id: str,
    canonical_url: str,
    final_url: str,
    content_hash: str,
    chunk_count: int,
) -> CrawledPage:
    row = (
        db.query(CrawledPage)
        .filter(
            CrawledPage.chatbot_id == chatbot_id,
            CrawledPage.canonical_url == canonical_url,
        )
        .one_or_none()
    )
    now = datetime.now(timezone.utc)
    if row is None:
        row = CrawledPage(
            chatbot_id=chatbot_id,
            canonical_url=canonical_url,
            final_url=final_url,
            content_hash=content_hash,
            chunk_count=chunk_count,
            last_crawled_at=now,
        )
        db.add(row)
    else:
        row.final_url = final_url
        row.content_hash = content_hash
        row.chunk_count = chunk_count
        row.last_crawled_at = now
    db.commit()
    db.refresh(row)
    return row


def delete_page(db: Session, page: CrawledPage) -> None:
    db.delete(page)
    db.commit()
