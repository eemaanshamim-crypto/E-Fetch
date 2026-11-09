from dataclasses import dataclass
from datetime import datetime, timezone
from typing import Literal

from sqlalchemy.orm import Session

from app.crud import crawled_page as crud_crawled_page
from app.models.chatbot import Chatbot
from app.services.chroma_store import ChromaStore
from app.services.chunking import TextChunker
from app.services.crawler.site_crawler import SiteCrawler
from app.services.crawler.url_utils import normalize_url, url_key
from app.services.scraper import ScrapeError

IngestMode = Literal["full", "incremental"]


@dataclass
class IngestResult:
    chunk_count: int
    pages_crawled: int
    ingest_mode: IngestMode


class IngestService:
    def __init__(self) -> None:
        self._crawler = SiteCrawler()
        self._chunker = TextChunker()
        self._chroma = ChromaStore()

    def run_ingest(
        self,
        db: Session,
        chatbot: Chatbot,
        mode: IngestMode = "full",
    ) -> IngestResult:
        chatbot.ingest_status = "running"
        chatbot.ingest_error = None
        chatbot.ingest_progress_pages = 0
        db.commit()

        def on_progress(done: int, _total: int) -> None:
            chatbot.ingest_progress_pages = done
            db.commit()

        try:
            urls = self._crawler.discover(chatbot)
            if not urls:
                urls = [normalize_url(chatbot.website_url)]

            if mode == "full":
                result = self._run_full(db, chatbot, urls, on_progress)
            else:
                result = self._run_incremental(db, chatbot, urls, on_progress)

            chatbot.ingest_status = "ready"
            chatbot.ingest_error = None
            chatbot.ingest_progress_pages = None
            chatbot.pages_crawled = result.pages_crawled
            chatbot.chunk_count = result.chunk_count
            chatbot.last_ingested_at = datetime.now(timezone.utc)
            db.commit()
            db.refresh(chatbot)
            return result
        except Exception as exc:
            chatbot.ingest_status = "failed"
            chatbot.ingest_error = str(exc)[:2000]
            chatbot.ingest_progress_pages = None
            db.commit()
            raise

    def _run_full(
        self,
        db: Session,
        chatbot: Chatbot,
        urls: list[str],
        on_progress,
    ) -> IngestResult:
        self._chroma.delete_chatbot_collection(chatbot.id)
        crud_crawled_page.delete_all_pages_for_chatbot(db, chatbot.id)

        pages = self._crawler.crawl_pages(chatbot, urls, on_page_complete=on_progress)
        if not pages:
            raise ScrapeError("No pages could be crawled")

        ingested_at = datetime.now(timezone.utc).isoformat()
        total_chunks = self._index_pages(db, chatbot, pages, ingested_at)
        return IngestResult(
            chunk_count=total_chunks,
            pages_crawled=len(pages),
            ingest_mode="full",
        )

    def _run_incremental(
        self,
        db: Session,
        chatbot: Chatbot,
        urls: list[str],
        on_progress,
    ) -> IngestResult:
        existing = {
            p.canonical_url: p for p in crud_crawled_page.list_pages_for_chatbot(db, chatbot.id)
        }
        all_pages = self._crawler.crawl_pages(
            chatbot,
            urls,
            on_page_complete=on_progress,
        )
        pages = []
        for page in all_pages:
            old = existing.get(page.canonical_url)
            if old is not None and old.content_hash == page.content_hash:
                continue
            pages.append(page)

        ingested_at = datetime.now(timezone.utc).isoformat()
        discovered = {normalize_url(u) for u in urls}

        for canonical, row in list(existing.items()):
            if canonical not in discovered:
                ids = self._chroma.list_ids_for_source_url(chatbot.id, row.final_url)
                if not ids:
                    ids = self._chroma.list_ids_for_source_url(chatbot.id, canonical)
                self._chroma.delete_ids(chatbot.id, ids)
                crud_crawled_page.delete_page(db, row)

        for page in pages:
            old = existing.get(page.canonical_url)
            if old is not None:
                ids = self._chroma.list_ids_for_source_url(chatbot.id, old.final_url)
                if not ids:
                    ids = self._chroma.list_ids_for_source_url(chatbot.id, page.canonical_url)
                self._chroma.delete_ids(chatbot.id, ids)

        if pages:
            self._index_pages(db, chatbot, pages, ingested_at)

        db.expire_all()
        remaining = crud_crawled_page.list_pages_for_chatbot(db, chatbot.id)
        total_chunks = sum(p.chunk_count for p in remaining)
        return IngestResult(
            chunk_count=total_chunks,
            pages_crawled=len(remaining),
            ingest_mode="incremental",
        )

    def _index_pages(
        self,
        db: Session,
        chatbot: Chatbot,
        pages,
        ingested_at: str,
    ) -> int:
        ids: list[str] = []
        documents: list[str] = []
        metadatas: list[dict] = []
        global_chunk = 0
        total = 0

        for page in pages:
            chunks = self._chunker.split(page.text)
            if not chunks:
                continue
            ukey = url_key(page.canonical_url)
            for chunk in chunks:
                chunk_id = f"{chatbot.id}_{ukey}_{chunk.chunk_index}"
                ids.append(chunk_id)
                documents.append(chunk.text)
                metadatas.append(
                    {
                        "chatbot_id": chatbot.id,
                        "company_id": chatbot.company_id,
                        "source_url": page.final_url,
                        "canonical_url": page.canonical_url,
                        "chunk_index": global_chunk,
                        "page_chunk_index": chunk.chunk_index,
                        "ingested_at": ingested_at,
                    }
                )
                global_chunk += 1
            crud_crawled_page.upsert_page(
                db,
                chatbot_id=chatbot.id,
                canonical_url=page.canonical_url,
                final_url=page.final_url,
                content_hash=page.content_hash,
                chunk_count=len(chunks),
            )
            total += len(chunks)

        if ids:
            self._chroma.upsert_chunks(chatbot.id, ids, documents, metadatas)
        return total


def run_ingest_background(chatbot_id: str, mode: IngestMode = "full") -> None:
    from app.crud import chatbot as crud_chatbot
    from app.database import SessionLocal

    db = SessionLocal()
    try:
        chatbot = crud_chatbot.get_chatbot(db, chatbot_id)
        if chatbot is None:
            return
        if chatbot.ingest_status not in ("pending", "running"):
            return
        IngestService().run_ingest(db, chatbot, mode=mode)
    finally:
        db.close()
