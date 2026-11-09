from __future__ import annotations

import xml.etree.ElementTree as ET
from collections import deque
from urllib.parse import urljoin, urlparse

import httpx
from bs4 import BeautifulSoup

from app.config import settings
from app.services.crawler.url_utils import is_crawlable_url, normalize_url, resolve_href, same_host
from app.services.scraper import WebsiteScraper

_SITEMAP_NS = {"sm": "http://www.sitemaps.org/schemas/sitemap/0.9"}
_MAX_SITEMAP_INDEX_CHILDREN = 5


def parse_sitemap_locs(xml_text: str) -> list[str]:
    try:
        root = ET.fromstring(xml_text)
    except ET.ParseError:
        return []

    tag = _strip_ns(root.tag)
    locs: list[str] = []

    if tag == "sitemapindex":
        for sitemap_el in root.findall(".//sm:sitemap", _SITEMAP_NS)[:_MAX_SITEMAP_INDEX_CHILDREN]:
            loc = sitemap_el.find("sm:loc", _SITEMAP_NS)
            if loc is not None and loc.text:
                locs.append(loc.text.strip())
    elif tag == "urlset":
        for url_el in root.findall(".//sm:url", _SITEMAP_NS):
            loc = url_el.find("sm:loc", _SITEMAP_NS)
            if loc is not None and loc.text:
                locs.append(loc.text.strip())
    else:
        for loc_el in root.iter():
            if _strip_ns(loc_el.tag) == "loc" and loc_el.text:
                locs.append(loc_el.text.strip())

    return locs


def _strip_ns(tag: str) -> str:
    if "}" in tag:
        return tag.split("}", 1)[1]
    return tag


def fetch_sitemap_urls(seed_url: str, client: httpx.Client) -> list[str]:
    parsed = urlparse(seed_url)
    base = f"{parsed.scheme}://{parsed.netloc}"
    candidates = [
        urljoin(base, "/sitemap.xml"),
        urljoin(base, "/sitemap_index.xml"),
    ]
    collected: list[str] = []
    for sitemap_url in candidates:
        try:
            response = client.get(sitemap_url)
        except httpx.HTTPError:
            continue
        if response.status_code >= 400:
            continue
        locs = parse_sitemap_locs(response.text)
        if not locs:
            continue
        if locs and all(_looks_like_sitemap_url(u) for u in locs):
            for child in locs[:_MAX_SITEMAP_INDEX_CHILDREN]:
                try:
                    child_resp = client.get(child)
                except httpx.HTTPError:
                    continue
                if child_resp.status_code < 400:
                    collected.extend(parse_sitemap_locs(child_resp.text))
        else:
            collected.extend(locs)
        if collected:
            break
    return collected


def _looks_like_sitemap_url(url: str) -> bool:
    lower = url.lower()
    return lower.endswith(".xml") or "sitemap" in lower


def discover_sitemap_urls(seed_url: str, max_pages: int) -> list[str]:
    timeout = httpx.Timeout(settings.scrape_timeout_seconds)
    with httpx.Client(
        timeout=timeout,
        follow_redirects=True,
        headers={"User-Agent": "E-Fetch-Bot/0.1 (+https://github.com/e-fetch)"},
    ) as client:
        raw = fetch_sitemap_urls(seed_url, client)
    urls: list[str] = []
    seen: set[str] = set()
    for item in raw:
        if not same_host(seed_url, item) or not is_crawlable_url(item):
            continue
        canonical = normalize_url(item)
        if canonical in seen:
            continue
        seen.add(canonical)
        urls.append(canonical)
        if len(urls) >= max_pages:
            break
    return urls


def discover_link_urls(
    seed_url: str,
    max_pages: int,
    max_depth: int,
    scraper: WebsiteScraper | None = None,
) -> list[str]:
    scraper = scraper or WebsiteScraper()
    seed = normalize_url(seed_url)
    queue: deque[tuple[str, int]] = deque([(seed, 0)])
    seen: set[str] = {seed}
    ordered: list[str] = [seed]

    while queue and len(ordered) < max_pages:
        current, depth = queue.popleft()
        if depth >= max_depth and current != seed:
            continue
        try:
            html, final_url = scraper.fetch_html(current)
        except Exception:
            if current == seed:
                return ordered
            continue
        if not same_host(seed_url, final_url):
            continue
        soup = BeautifulSoup(html, "lxml")
        for tag in soup.find_all("a", href=True):
            resolved = resolve_href(final_url, tag["href"])
            if resolved is None or not same_host(seed_url, resolved):
                continue
            if resolved in seen:
                continue
            seen.add(resolved)
            ordered.append(resolved)
            if len(ordered) >= max_pages:
                break
            queue.append((resolved, depth + 1))
        if len(ordered) >= max_pages:
            break
    return ordered[:max_pages]


def discover_urls(
    seed_url: str,
    *,
    max_pages: int,
    max_depth: int,
    mode: str,
    scraper: WebsiteScraper | None = None,
) -> list[str]:
    scraper = scraper or WebsiteScraper()
    seed = normalize_url(seed_url)

    if mode == "sitemap_only":
        urls = discover_sitemap_urls(seed, max_pages)
        return urls if urls else [seed]

    if mode == "links_only":
        return discover_link_urls(seed, max_pages, max_depth, scraper)

    # sitemap_then_links
    urls = discover_sitemap_urls(seed, max_pages)
    if urls:
        if seed not in urls:
            urls = [seed] + [u for u in urls if u != seed]
        return urls[:max_pages]
    return discover_link_urls(seed, max_pages, max_depth, scraper)
