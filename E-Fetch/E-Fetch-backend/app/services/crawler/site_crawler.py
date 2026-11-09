from __future__ import annotations

import time
from collections.abc import Callable
from dataclasses import dataclass

from app.config import settings
from app.models.chatbot import Chatbot
from app.services.crawler.discovery import discover_urls
from app.services.crawler.url_utils import content_hash, normalize_url
from app.services.scraper import ScrapeError, WebsiteScraper


@dataclass
class PageDocument:
    canonical_url: str
    final_url: str
    text: str
    content_hash: str


def effective_crawl_settings(chatbot: Chatbot) -> tuple[int, int, str]:
    max_pages = chatbot.crawl_max_pages or settings.crawl_max_pages
    max_depth = chatbot.crawl_max_depth or settings.crawl_max_depth
    mode = chatbot.crawl_mode or settings.crawl_mode
    return max_pages, max_depth, mode


class SiteCrawler:
    def __init__(self, scraper: WebsiteScraper | None = None) -> None:
        self._scraper = scraper or WebsiteScraper()

    def discover(self, chatbot: Chatbot) -> list[str]:
        max_pages, max_depth, mode = effective_crawl_settings(chatbot)
        return discover_urls(
            chatbot.website_url,
            max_pages=max_pages,
            max_depth=max_depth,
            mode=mode,
            scraper=self._scraper,
        )

    def crawl_pages(
        self,
        chatbot: Chatbot,
        urls: list[str],
        *,
        skip_if_hash: dict[str, str] | None = None,
        on_page_complete: Callable[[int, int], None] | None = None,
    ) -> list[PageDocument]:
        skip_if_hash = skip_if_hash or {}
        delay = settings.crawl_rate_limit_delay_sec
        pages: list[PageDocument] = []

        total = len(urls)
        for index, url in enumerate(urls):
            canonical = normalize_url(url)
            if delay > 0 and index > 0:
                time.sleep(delay)
            try:
                text, final_url = self._scraper.fetch_text(canonical)
            except ScrapeError:
                if canonical == normalize_url(chatbot.website_url):
                    raise
                if on_page_complete:
                    on_page_complete(index + 1, total)
                continue
            digest = content_hash(text)
            if skip_if_hash.get(canonical) == digest:
                if on_page_complete:
                    on_page_complete(index + 1, total)
                continue
            pages.append(
                PageDocument(
                    canonical_url=canonical,
                    final_url=final_url,
                    text=text,
                    content_hash=digest,
                )
            )
            if on_page_complete:
                on_page_complete(index + 1, total)
        return pages
