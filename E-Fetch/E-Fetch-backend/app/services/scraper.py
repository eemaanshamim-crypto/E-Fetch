import re
from urllib.parse import urlparse

import httpx
import trafilatura
from bs4 import BeautifulSoup

from app.config import settings


class ScrapeError(Exception):
    """Base scrape failure."""


class ScrapeTimeoutError(ScrapeError):
    pass


class ScrapeHTTPError(ScrapeError):
    def __init__(self, status_code: int, message: str = ""):
        self.status_code = status_code
        super().__init__(message or f"HTTP {status_code}")


class ScrapeEmptyContentError(ScrapeError):
    pass


class ScrapeInvalidURLError(ScrapeError):
    pass


_USER_AGENT = "E-Fetch-Bot/0.1 (+https://github.com/e-fetch)"


def _normalize_whitespace(text: str) -> str:
    text = re.sub(r"[ \t]+", " ", text)
    text = re.sub(r"\n{3,}", "\n\n", text)
    return text.strip()


def _validate_url(url: str) -> None:
    parsed = urlparse(url)
    if parsed.scheme not in ("http", "https"):
        raise ScrapeInvalidURLError("URL must use http or https")
    if not parsed.netloc:
        raise ScrapeInvalidURLError("URL must include a host")


def _fallback_extract(html: str) -> str:
    soup = BeautifulSoup(html, "lxml")
    for tag in soup(["script", "style", "nav", "footer", "header", "noscript"]):
        tag.decompose()
    return soup.get_text(separator="\n", strip=True)


class WebsiteScraper:
    def fetch_html(self, url: str) -> tuple[str, str]:
        _validate_url(url)
        timeout = httpx.Timeout(settings.scrape_timeout_seconds)
        try:
            with httpx.Client(
                timeout=timeout,
                follow_redirects=True,
                headers={"User-Agent": _USER_AGENT},
            ) as client:
                response = client.get(url)
        except httpx.TimeoutException as exc:
            raise ScrapeTimeoutError("Request timed out") from exc
        except httpx.HTTPError as exc:
            raise ScrapeError(str(exc)) from exc

        if response.status_code >= 400:
            raise ScrapeHTTPError(response.status_code)

        content = response.content
        if len(content) > settings.scrape_max_bytes:
            content = content[: settings.scrape_max_bytes]

        html = content.decode(response.encoding or "utf-8", errors="replace")
        return html, str(response.url)

    def fetch_text(self, url: str) -> tuple[str, str]:
        html, final_url = self.fetch_html(url)

        text = trafilatura.extract(html, url=final_url, include_comments=False)
        if not text or len(text.strip()) < 50:
            text = _fallback_extract(html)

        text = _normalize_whitespace(text)
        if not text:
            raise ScrapeEmptyContentError("No extractable text on page")

        return text, final_url
