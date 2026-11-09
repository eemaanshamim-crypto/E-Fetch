from unittest.mock import MagicMock, patch

from app.services.crawler.site_crawler import PageDocument
from app.services.ingest import IngestService


def test_full_ingest_indexes_multiple_source_urls(client, db_session):
    from app.crud import chatbot as crud_chatbot
    from app.crud import company as crud_company
    from app.schemas.company import CompanyCreate

    company = crud_company.create_company(
        db_session, CompanyCreate(name="Crawl Co")
    )
    from app.schemas.chatbot import ChatbotCreate

    bot = crud_chatbot.create_chatbot(
        db_session,
        company.id,
        ChatbotCreate(
            name="Bot",
            website_url="https://example.com",
            business_type="saas",
        ),
    )

    pages = [
        PageDocument(
            canonical_url="https://example.com/",
            final_url="https://example.com/",
            text="Home page " + ("content " * 40),
            content_hash="hash1",
        ),
        PageDocument(
            canonical_url="https://example.com/about",
            final_url="https://example.com/about",
            text="About page " + ("content " * 40),
            content_hash="hash2",
        ),
    ]

    service = IngestService()
    service._crawler = MagicMock()
    service._crawler.discover.return_value = [p.canonical_url for p in pages]
    service._crawler.crawl_pages.return_value = pages
    service._chroma = MagicMock()
    service._chroma.delete_chatbot_collection = MagicMock()
    service._chroma.upsert_chunks = MagicMock()

    result = service.run_ingest(db_session, bot, mode="full")
    assert result.pages_crawled == 2
    assert result.chunk_count > 0

    upsert_args = service._chroma.upsert_chunks.call_args
    metadatas = upsert_args[0][3]
    urls = {m["source_url"] for m in metadatas}
    assert "https://example.com/" in urls
    assert "https://example.com/about" in urls
