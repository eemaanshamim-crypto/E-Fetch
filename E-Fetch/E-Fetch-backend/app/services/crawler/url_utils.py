import hashlib
import re
from urllib.parse import urljoin, urlparse, urlunparse

_BINARY_EXT = re.compile(
    r"\.(pdf|zip|gz|png|jpe?g|gif|webp|svg|ico|mp4|mp3|woff2?|ttf|eot)$",
    re.I,
)


def normalize_url(url: str) -> str:
    parsed = urlparse(url.strip())
    path = parsed.path or "/"
    if path != "/" and path.endswith("/"):
        path = path.rstrip("/")
    normalized = urlunparse(
        (parsed.scheme.lower(), parsed.netloc.lower(), path, "", parsed.query, "")
    )
    return normalized


def same_host(seed: str, candidate: str) -> bool:
    seed_p = urlparse(seed)
    cand_p = urlparse(candidate)
    return (
        seed_p.scheme in ("http", "https")
        and cand_p.scheme in ("http", "https")
        and cand_p.netloc.lower() == seed_p.netloc.lower()
    )


def is_crawlable_url(url: str) -> bool:
    parsed = urlparse(url)
    if parsed.scheme not in ("http", "https"):
        return False
    if not parsed.netloc:
        return False
    path = parsed.path or "/"
    if _BINARY_EXT.search(path):
        return False
    return True


def resolve_href(base_url: str, href: str) -> str | None:
    href = href.strip()
    if not href or href.startswith(("#", "mailto:", "tel:", "javascript:")):
        return None
    absolute = urljoin(base_url, href)
    if not is_crawlable_url(absolute):
        return None
    return normalize_url(absolute)


def content_hash(text: str) -> str:
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


def url_key(canonical_url: str) -> str:
    return hashlib.sha256(canonical_url.encode("utf-8")).hexdigest()[:16]
