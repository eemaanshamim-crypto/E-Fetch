from dataclasses import dataclass
from datetime import datetime, timezone

from sqlalchemy.orm import Session

from app.models.chatbot import Chatbot
from app.services.chroma_store import ChromaStore
from app.services.chunking import TextChunker
from app.services.scraper import ScrapeError, WebsiteScraper


@dataclass
class IngestResult:
    chunk_count: int
    source_url: str


class IngestService:
    def __init__(self) -> None:
        self._scraper = WebsiteScraper()
        self._chunker = TextChunker()
        self._chroma = ChromaStore()

    def run_ingest(self, db: Session, chatbot: Chatbot) -> IngestResult:
        chatbot.ingest_status = "running"
        chatbot.ingest_error = None
        db.commit()

        try:
            text, final_url = self._scraper.fetch_text(chatbot.website_url)
            chunks = self._chunker.split(text)
            if not chunks:
                raise ScrapeError("Chunking produced no content")

            ingested_at = datetime.now(timezone.utc).isoformat()
            self._chroma.delete_chatbot_collection(chatbot.id)

            ids: list[str] = []
            documents: list[str] = []
            metadatas: list[dict] = []

            for chunk in chunks:
                ids.append(f"{chatbot.id}_{chunk.chunk_index}")
                documents.append(chunk.text)
                metadatas.append(
                    {
                        "chatbot_id": chatbot.id,
                        "company_id": chatbot.company_id,
                        "source_url": final_url,
                        "chunk_index": chunk.chunk_index,
                        "ingested_at": ingested_at,
                    }
                )

            self._chroma.upsert_chunks(chatbot.id, ids, documents, metadatas)

            chatbot.ingest_status = "ready"
            chatbot.chunk_count = len(chunks)
            chatbot.last_ingested_at = datetime.now(timezone.utc)
            chatbot.ingest_error = None
            db.commit()
            db.refresh(chatbot)

            return IngestResult(chunk_count=len(chunks), source_url=final_url)
        except Exception as exc:
            chatbot.ingest_status = "failed"
            chatbot.ingest_error = str(exc)[:2000]
            db.commit()
            raise


def run_ingest_background(chatbot_id: str) -> None:
    from app.crud import chatbot as crud_chatbot
    from app.database import SessionLocal

    db = SessionLocal()
    try:
        chatbot = crud_chatbot.get_chatbot(db, chatbot_id)
        if chatbot is None:
            return
        if chatbot.ingest_status not in ("pending", "running"):
            return
        IngestService().run_ingest(db, chatbot)
    finally:
        db.close()
